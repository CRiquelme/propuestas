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

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'title.required' => 'Escribe un título.',
            'title.string' => 'Escribe un título.',
            'title.max' => 'El título admite hasta 255 caracteres.',
            'applicant.string' => 'El solicitante no es válido.',
            'applicant.max' => 'El solicitante admite hasta 255 caracteres.',
            'email.email' => 'El correo no es válido.',
            'email.max' => 'El correo admite hasta 255 caracteres.',
            'description.string' => 'La descripción no es válida.',
            'description.max' => 'La descripción admite hasta 5000 caracteres.',
            'document_type.required' => 'Elige un tipo de documento.',
            'document_type.string' => 'Elige un tipo de documento.',
            'document_type.in' => 'El tipo de documento no es válido.',
            'amount_basis.required' => 'Elige una base del monto.',
            'amount_basis.string' => 'Elige una base del monto.',
            'amount_basis.in' => 'La base del monto no es válida.',
            'tax_year.required' => 'Elige un año de tasas.',
            'tax_year.integer' => 'El año de tasas no es válido.',
            'tax_year.exists' => 'El año de tasas no es válido.',
            'items.array' => 'Los ítems no son válidos.',
            'items.*.id.integer' => 'El ítem no es válido.',
            'items.*.id.min' => 'El ítem no es válido.',
            'items.*.work.string' => 'El trabajo no es válido.',
            'items.*.work.max' => 'El trabajo admite hasta 255 caracteres.',
            'items.*.hours.integer' => 'Las horas deben ser un entero de al menos 1.',
            'items.*.hours.min' => 'Las horas deben ser un entero de al menos 1.',
            'items.*.hourly_rate.required' => 'El valor hora debe ser un entero de al menos 1.',
            'items.*.hourly_rate.integer' => 'El valor hora debe ser un entero de al menos 1.',
            'items.*.hourly_rate.min' => 'El valor hora debe ser un entero de al menos 1.',
            'item.array' => 'El ítem no es válido.',
            'item.work.string' => 'El trabajo no es válido.',
            'item.work.max' => 'El trabajo admite hasta 255 caracteres.',
            'item.hours.integer' => 'Las horas deben ser un entero de al menos 1.',
            'item.hours.min' => 'Las horas deben ser un entero de al menos 1.',
        ];
    }
}
