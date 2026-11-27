<?php

use App\Http\Controllers\Admin\CompetitionModerationController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\RegistrationMonitorController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Auth\AuthController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login'])->name('login.store');
});

Route::post('/logout', [AuthController::class, 'logout'])
    ->middleware('auth')
    ->name('logout');

Route::middleware(['auth', 'role:admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

        Route::get('/users', [UserController::class, 'index'])->name('users.index');
        Route::post('/users', [UserController::class, 'store'])->name('users.store');
        Route::put('/users/{user}', [UserController::class, 'update'])->name('users.update');
        Route::patch('/users/{user}/toggle-active', [UserController::class, 'toggleActive'])->name('users.toggle-active');
        Route::patch('/users/{user}/reset-password', [UserController::class, 'resetPassword'])->name('users.reset-password');

        Route::get('/competitions', [CompetitionModerationController::class, 'index'])->name('competitions.index');
        Route::put('/competitions/{competition}', [CompetitionModerationController::class, 'update'])->name('competitions.update');
        Route::patch('/competitions/{competition}/status', [CompetitionModerationController::class, 'updateStatus'])->name('competitions.status');
        Route::delete('/competitions/{competition}', [CompetitionModerationController::class, 'destroy'])->name('competitions.destroy');
        Route::patch('/competitions/{competition}/restore', [CompetitionModerationController::class, 'restore'])->name('competitions.restore');

        Route::get('/registrations', [RegistrationMonitorController::class, 'index'])->name('registrations.index');
    });
