<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    protected $fillable = ['key', 'value', 'group'];
    
    protected $table = 'settings';
    
    protected $primaryKey = 'id';
    
    public $timestamps = true;
    
    const CREATED_AT = 'created_at';
    const UPDATED_AT = 'updated_at';
    
    protected $mapping = [
        'key' => 'setting_key',
        'value' => 'setting_value',
        'group' => 'setting_group',
    ];
    
    public static function get($key, $default = null)
    {
        $setting = static::where('setting_key', $key)->first();
        return $setting ? $setting->setting_value : $default;
    }

    public static function set($key, $value, $group = 'general')
    {
        return static::updateOrCreate(['setting_key' => $key], ['setting_value' => $value, 'setting_group' => $group]);
    }
}