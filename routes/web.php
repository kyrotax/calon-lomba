<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Landing');
})->name('landing');

Route::get('/login', function () {
    return Inertia::render('Auth/Login');
})->name('login');

Route::get('/vendor/register', function () {
    return Inertia::render('Auth/VendorRegister');
})->name('vendor.register');
