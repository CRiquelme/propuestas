<?php

declare(strict_types=1);

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

final class UpdateProposalRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, ValidationRule|array<mixed>|string> */
    public function rules(): array
    {
        return [
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'applicant' => ['sometimes', 'nullable', 'string', 'max:255'],
            'email' => ['sometimes', 'nullable', 'email', 'max:255'],
            'description' => ['sometimes', 'nullable', 'string', 'max:5000'],
            'document_type' => ['sometimes', 'required', 'string', 'in:invoice,receipt'],
            'amount_basis' => ['sometimes', 'required', 'string', 'in:net,total,gross,liquid'],
            'tax_year' => ['sometimes', 'required', 'integer', 'exists:tax_rates,year'],
            'items' => ['sometimes', 'array'],
            'items.*.id' => ['sometimes', 'integer', 'min:1'],
            'items.*.work' => ['sometimes', 'nullable', 'string', 'max:255'],
            'items.*.hours' => ['sometimes', 'nullable', 'integer', 'min:1'],
            'items.*.hourly_rate' => ['sometimes', 'required', 'integer', 'min:1'],
            'item' => ['sometimes', 'array'],
            'item.work' => ['sometimes', 'nullable', 'string', 'max:255'],
            'item.hours' => ['sometimes', 'nullable', 'integer', 'min:1'],
        ];
    }
}
