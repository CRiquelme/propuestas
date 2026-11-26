<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;

final class AuthController extends Controller
{
    public function register(RegisterRequest $request): JsonResponse
    {
        /** @var array{name: string, email: string, password: string} $data */
        $data = $request->validated();
        $user = User::query()->create($data);

        Auth::guard('web')->login($user);
        $request->session()->regenerate();

        return response()->json(['data' => $this->payload($user)], 201);
    }

    public function login(LoginRequest $request): JsonResponse
    {
        /** @var array{email: string, password: string} $credentials */
        $credentials = $request->validated();

        if (! Auth::guard('web')->attempt($credentials)) {
            return response()->json(['message' => 'Correo o contraseña incorrectos'], 422);
        }

        $request->session()->regenerate();

        return $this->me($request);
    }

    public function logout(Request $request): Response
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->noContent();
    }

    public function me(Request $request): JsonResponse
    {
        $user = $request->user();

        if (! $user instanceof User) {
            abort(401);
        }

        return response()->json(['data' => $this->payload($user)]);
    }

    /**
     * @return array{id: int, name: string, email: string}
     */
    private function payload(User $user): array
    {
        /** @var int $id */
        $id = $user->getKey();

        return [
            'id' => $id,
            'name' => $user->name,
            'email' => $user->email,
        ];
    }
}
