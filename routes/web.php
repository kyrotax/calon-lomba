<?php

use App\Http\Controllers\Admin\CompetitionModerationController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\RegistrationMonitorController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\Vendor\VendorCompetitionController;
use App\Http\Controllers\Vendor\VendorOtpController;
use App\Http\Controllers\Vendor\VendorProfileController;
use App\Http\Controllers\Vendor\VendorRegisterController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Landing');
})->name('landing');

// Preview routes for Student Portal frontend prototype (no backend/DB yet)
Route::prefix('student')
    ->name('student.')
    ->group(function () {
        Route::get('/', fn () => Inertia::render('Student/Portal', ['initialView' => 'catalog']))->name('catalog');
        Route::get('/lomba/{id}', fn (int $id) => Inertia::render('Student/Portal', ['initialView' => 'detail', 'initialCompId' => $id]))
            ->whereNumber('id')
            ->name('detail');
        Route::get('/tim', fn () => Inertia::render('Student/Portal', ['initialView' => 'team']))->name('team');
        Route::get('/bookmark', fn () => Inertia::render('Student/Portal', ['initialView' => 'bookmark']))->name('bookmark');
        Route::get('/pesan', fn () => Inertia::render('Student/Portal', ['initialView' => 'pesan']))->name('pesan');
        Route::get('/dosen', fn () => Inertia::render('Student/Portal', ['initialView' => 'dosen']))->name('dosen');
        Route::get('/profil', fn () => Inertia::render('Student/Portal', ['initialView' => 'profile']))->name('profile');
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

Route::prefix('vendor')
    ->name('vendor.')
    ->group(function () {
        Route::middleware('guest')->group(function () {
            Route::get('/register', [VendorRegisterController::class, 'show'])->name('register');
            Route::post('/register', [VendorRegisterController::class, 'store'])->name('register.store');
        });

        Route::middleware(['auth', 'role:vendor'])->group(function () {
            Route::get('/verify-otp', [VendorOtpController::class, 'show'])->name('otp.show');
            Route::post('/verify-otp', [VendorOtpController::class, 'verify'])->name('otp.verify');
            Route::post('/resend-otp', [VendorOtpController::class, 'resend'])->name('otp.resend');

            Route::middleware('vendor.otp')->group(function () {
                Route::get('/profile', [VendorProfileController::class, 'edit'])->name('profile.edit');
                Route::put('/profile', [VendorProfileController::class, 'update'])->name('profile.update');

                Route::middleware('vendor.profile')->group(function () {
                    Route::get('/competitions', [VendorCompetitionController::class, 'index'])->name('competitions.index');
                    Route::post('/competitions', [VendorCompetitionController::class, 'store'])->name('competitions.store');
                    Route::put('/competitions/{competition}', [VendorCompetitionController::class, 'update'])->name('competitions.update');
                    Route::patch('/competitions/{competition}/status', [VendorCompetitionController::class, 'updateStatus'])->name('competitions.status');
                });
            });
        });
    });
