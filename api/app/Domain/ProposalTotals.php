<?php

declare(strict_types=1);

namespace App\Domain;

use InvalidArgumentException;

final class ProposalTotals
{
    /** @return array{net: int, vat: int, total: int}|array{gross: int, withholding: int, liquid: int} */
    public static function calculate(
        int $amount,
        string $documentType,
        string $amountBasis,
        int $vatBasisPoints,
        int $withholdingBasisPoints,
    ): array {
        if ($amount < 0 || $vatBasisPoints < 0 || $withholdingBasisPoints < 0 || $withholdingBasisPoints >= 10_000) {
            throw new InvalidArgumentException('Amounts and tax rates must be non-negative and valid.');
        }

        if ($documentType === 'invoice' && $amountBasis === 'net') {
            $vat = self::roundHalfUp($amount * $vatBasisPoints, 10_000);

            return ['net' => $amount, 'vat' => $vat, 'total' => $amount + $vat];
        }

        if ($documentType === 'invoice' && $amountBasis === 'total') {
            $net = self::roundHalfUp($amount * 10_000, 10_000 + $vatBasisPoints);

            return ['net' => $net, 'vat' => $amount - $net, 'total' => $amount];
        }

        if ($documentType === 'receipt' && $amountBasis === 'gross') {
            $withholding = self::roundHalfUp($amount * $withholdingBasisPoints, 10_000);

            return ['gross' => $amount, 'withholding' => $withholding, 'liquid' => $amount - $withholding];
        }

        if ($documentType === 'receipt' && $amountBasis === 'liquid') {
            $gross = self::roundHalfUp($amount * 10_000, 10_000 - $withholdingBasisPoints);

            return ['gross' => $gross, 'withholding' => $gross - $amount, 'liquid' => $amount];
        }

        throw new InvalidArgumentException('The amount basis does not match the document type.');
    }

    public static function itemCost(int $hours, int $hourlyRate): int
    {
        return $hours * $hourlyRate;
    }

    public static function roundHalfUp(int $numerator, int $denominator): int
    {
        if ($numerator < 0 || $denominator <= 0) {
            throw new InvalidArgumentException('Half-up rounding requires a non-negative numerator and positive denominator.');
        }

        return intdiv(($numerator * 2) + $denominator, 2 * $denominator);
    }
}
