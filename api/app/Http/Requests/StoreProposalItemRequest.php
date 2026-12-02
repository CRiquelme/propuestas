<?php

declare(strict_types=1);

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

final class StoreProposalItemRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, ValidationRule|array<mixed>|string> */
    public function rules(): array
    {
        return [
            'work' => ['nullable', 'string', 'max:255'],
            'hours' => ['nullable', 'integer', 'min:1'],
            'hourly_rate' => ['required', 'integer', 'min:1'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'work.string' => 'El trabajo no es válido.',
            'work.max' => 'El trabajo admite hasta 255 caracteres.',
            'hours.integer' => 'Las horas deben ser un entero de al menos 1.',
            'hours.min' => 'Las horas deben ser un entero de al menos 1.',
            'hourly_rate.required' => 'El valor hora debe ser un entero de al menos 1.',
            'hourly_rate.integer' => 'El valor hora debe ser un entero de al menos 1.',
            'hourly_rate.min' => 'El valor hora debe ser un entero de al menos 1.',
        ];
    }
}
