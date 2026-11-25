<?php

declare(strict_types=1);

use App\Domain\ProposalTotals;

it('calcula el costo de un ítem con enteros', function (): void {
    expect(ProposalTotals::itemCost(3, 20_000))->toBe(60_000);
});

it('calcula una Factura desde el neto de 2026', function (): void {
    expect(ProposalTotals::calculate(100_000, 'invoice', 'net', 1_900, 1_525))
        ->toBe(['net' => 100_000, 'vat' => 19_000, 'total' => 119_000]);
});

it('reconcilia una Factura con IVA incluido de 120005 pesos', function (): void {
    expect(ProposalTotals::calculate(120_005, 'invoice', 'total', 1_900, 1_525))
        ->toBe(['net' => 100_845, 'vat' => 19_160, 'total' => 120_005]);
});

it('calcula una Boleta bruta 2026', function (): void {
    expect(ProposalTotals::calculate(100_000, 'receipt', 'gross', 1_900, 1_525))
        ->toBe(['gross' => 100_000, 'withholding' => 15_250, 'liquid' => 84_750]);
});

it('calcula una Boleta bruta 2027', function (): void {
    expect(ProposalTotals::calculate(100_000, 'receipt', 'gross', 1_900, 1_600))
        ->toBe(['gross' => 100_000, 'withholding' => 16_000, 'liquid' => 84_000]);
});

it('calcula una Boleta bruta 2028', function (): void {
    expect(ProposalTotals::calculate(100_000, 'receipt', 'gross', 1_900, 1_700))
        ->toBe(['gross' => 100_000, 'withholding' => 17_000, 'liquid' => 83_000]);
});

it('calcula una Boleta líquida 2026 con el bruto correcto', function (): void {
    expect(ProposalTotals::calculate(84_750, 'receipt', 'liquid', 1_900, 1_525))
        ->toBe(['gross' => 100_000, 'withholding' => 15_250, 'liquid' => 84_750]);
});

it('divide el líquido de Boleta por uno menos la retención y no por la tasa', function (): void {
    /** @var array{gross: int, withholding: int, liquid: int} $totals */
    $totals = ProposalTotals::calculate(84_750, 'receipt', 'liquid', 1_900, 1_525);

    expect($totals['gross'])->toBe(100_000)
        ->and($totals['gross'])->not->toBe(1_000_000);
});

it('redondea mitades al peso superior con half-up entero', function (): void {
    expect(ProposalTotals::roundHalfUp(1, 2))->toBe(1)
        ->and(ProposalTotals::roundHalfUp(4, 10))->toBe(0);
});
