<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            UsersAndSettingsSeeder::class,
            DestinationsAndServicesSeeder::class,
            PackagesSeeder::class,
            ContentMigrationAndAuditSeeder::class,
        ]);
    }
}
