<?php

use App\Http\Controllers\Admin\CompetitionModerationController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\InformasiDosenController;
use App\Http\Controllers\Admin\RegistrationMonitorController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\Auth\StudentRegisterController;
use App\Http\Controllers\Student\PortalController as StudentPortalController;
use App\Http\Controllers\Vendor\VendorCompetitionController;
use App\Http\Controllers\Vendor\VendorOtpController;
use App\Http\Controllers\Vendor\VendorProfileController;
use App\Http\Controllers\Vendor\VendorRegisterController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Landing');
})->name('landing');

// Student Portal routes (guest preview + DB-backed catalog, lecturers, and auth bookmarks)
Route::prefix('student')
    ->name('student.')
    ->group(function () {
        Route::get('/', [StudentPortalController::class, 'index'])->name('catalog');
        Route::get('/lomba/{id}', [StudentPortalController::class, 'detail'])
            ->whereNumber('id')
            ->name('detail');
        Route::get('/vendor/{user}', [StudentPortalController::class, 'vendorProfile'])
            ->whereNumber('user')
            ->name('vendor.profile');
        Route::get('/tim', [StudentPortalController::class, 'team'])->name('team');
        Route::get('/bookmark', [StudentPortalController::class, 'bookmark'])->name('bookmark');
        Route::post('/bookmark/{competition}', [StudentPortalController::class, 'toggleBookmark'])
            ->middleware('auth')
            ->name('bookmark.toggle');
        Route::get('/pesan', [StudentPortalController::class, 'pesan'])->name('pesan');
        Route::get('/dosen', [StudentPortalController::class, 'dosen'])->name('dosen');
        Route::get('/profil', [StudentPortalController::class, 'profile'])->name('profile');
        Route::patch('/profil', [StudentPortalController::class, 'updateProfile'])
            ->middleware(['auth', 'role:student'])
            ->name('profile.update');
    });

Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login'])->name('login.store');
    Route::post('/register', [StudentRegisterController::class, 'store'])->name('register.store');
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

        Route::get('/dosen', [InformasiDosenController::class, 'index'])->name('dosen.index');
        Route::post('/dosen', [InformasiDosenController::class, 'store'])->name('dosen.store');
        Route::put('/dosen/{informasiDosen}', [InformasiDosenController::class, 'update'])->name('dosen.update');
        Route::delete('/dosen/{informasiDosen}', [InformasiDosenController::class, 'destroy'])->name('dosen.destroy');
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
