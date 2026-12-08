<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;

class SetStaffPasswordCommand extends Command
{
    protected $signature = 'justtravel:staff-password {email}';
    protected $description = 'Set a new password for a staff account and sign out its existing sessions';

    public function handle(): int
    {
        $user = User::where('email', strtolower((string) $this->argument('email')))->first();
        if (!$user) {
            $this->error('No staff account with that email.');
            return self::FAILURE;
        }

        // Prompted, not passed as an argument, so it stays out of shell history.
        $password = (string) $this->secret('New password (at least 12 characters)');
        if (strlen($password) < 12) {
            $this->error('Password must be at least 12 characters.');
            return self::FAILURE;
        }
        if ($password !== (string) $this->secret('Repeat the password')) {
            $this->error('Passwords do not match.');
            return self::FAILURE;
        }

        $user->update(['password' => Hash::make($password)]);
        $user->tokens()->delete();
        $this->info("Password updated for {$user->email}.");

        return self::SUCCESS;
    }
}
