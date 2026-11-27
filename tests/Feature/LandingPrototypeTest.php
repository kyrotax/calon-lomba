<?php

namespace Tests\Feature;

use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class LandingPrototypeTest extends TestCase
{
    public function test_landing_and_auth_prototype_routes_render_expected_inertia_pages(): void
    {
        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Landing'));

        $this->get('/login')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Auth/Login'));

        $this->get('/vendor/register')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Auth/VendorRegister'));
    }
}
