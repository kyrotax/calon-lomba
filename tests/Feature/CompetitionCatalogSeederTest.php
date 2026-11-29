<?php

namespace Tests\Feature;

use App\Http\Controllers\Vendor\VendorCompetitionController;
use App\Models\Competition;
use App\Models\User;
use Database\Seeders\CompetitionCatalogSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CompetitionCatalogSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_competition_catalog_seeder_is_idempotent_and_visible_to_vendor_and_student(): void
    {
        $this->seed(CompetitionCatalogSeeder::class);
        $this->seed(CompetitionCatalogSeeder::class);

        $vendor = User::where('email', 'vendor@calo.test')->firstOrFail();

        $this->assertTrue($vendor->vendorProfile->is_profile_complete);

        $competitions = Competition::where('user_id', $vendor->id)->get();
        $this->assertCount(7, $competitions);

        foreach ($competitions as $competition) {
            $this->assertContains($competition->category, VendorCompetitionController::KATEGORI_LIST);
            $this->assertStringStartsWith('https://', $competition->registration_url);
            $this->assertSame('published', $competition->status);
            $this->assertFalse($competition->requires_advisor);
            $this->assertTrue($competition->deadline_at->gt($competition->start_at));
            $this->assertTrue($competition->deadline_at->isFuture());
        }

        $this->actingAs($vendor)
            ->get('/vendor/competitions')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Vendor/Competitions/Index')
                ->has('daftarLomba.data', 7)
            );

        $student = User::factory()->create([
            'role' => 'student',
            'is_active' => true,
            'otp_verified_at' => now(),
        ]);

        $this->actingAs($student)
            ->get('/student')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Student/Portal')
                ->has('competitions', 7)
            );
    }
}
