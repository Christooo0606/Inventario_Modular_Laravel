<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;

final class User extends Authenticatable
{
    protected $fillable = ['username', 'name', 'password', 'credential_version'];

    protected $hidden = ['password', 'credential_version', 'remember_token'];
}
