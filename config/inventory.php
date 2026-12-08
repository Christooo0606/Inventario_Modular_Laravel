<?php

return [
    'data' => env('TERMINALES_DATA', storage_path('inventario')),
    'username' => env('TERMINALES_ADMIN_USUARIO', 'admin'),
    'password' => env('TERMINALES_ADMIN_CONTRASENA', ''),
    'barcode' => env('TERMINALES_ZXING', 'ZXingReader'),
    'ocr' => env('TERMINALES_TESSERACT', 'tesseract'),
    'convert' => env('TERMINALES_IMAGEMAGICK', 'convert'),
];
