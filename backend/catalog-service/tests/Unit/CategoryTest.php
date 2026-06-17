<?php

namespace Tests\Unit;

use Tests\TestCase;
use App\Models\Category;
use Illuminate\Foundation\Testing\RefreshDatabase;

class CategoryTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_create_category()
    {
        $category = Category::create([
            'name' => 'Fashion',
            'slug' => 'fashion',
        ]);

        $this->assertDatabaseHas('categories', [
            'name' => 'Fashion'
        ]);
    }
}
