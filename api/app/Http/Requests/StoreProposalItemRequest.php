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
}
