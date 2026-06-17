<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class MediaController extends Controller
{
    /**
     * @OA\Post(
     *     path="/api/media/upload",
     *     summary="Upload file / hình ảnh",
     *     tags={"Media"},
     *     security={{"bearerAuth":{}}},
     *     @OA\RequestBody(
     *         required=true,
     *         @OA\MediaType(
     *             mediaType="multipart/form-data",
     *             @OA\Schema(
     *                 required={"file"},
     *                 @OA\Property(property="file", type="string", format="binary", description="File cần upload (Max 10MB)")
     *             )
     *         )
     *     ),
     *     @OA\Response(response=201, description="Upload thành công, trả về URL")
     * )
     */
    public function upload(Request $request)
    {
        $request->validate([
            'file' => 'required|file|image|max:10240' // max 10MB
        ]);

        $path = $request->file('file')->store('public/media');
        $url = Storage::url($path);

        return response()->json(['url' => $url, 'path' => $path], 201);
    }
}
