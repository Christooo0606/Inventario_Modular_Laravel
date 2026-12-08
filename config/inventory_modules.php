<?php

$text = static fn (string $id, string $name) => ['id' => $id, 'name' => $name, 'type' => 'text'];
$date = static fn (string $id, string $name) => ['id' => $id, 'name' => $name, 'type' => 'date'];
$list = static fn (string $id, string $name, array $options) => compact('id', 'name', 'options') + ['type' => 'list'];

$assigned = ['Asignado', 'Disponible', 'En reparación', 'En resguardo', 'En préstamo', 'Baja', 'Extraviado'];
$condition = ['Operativo', 'Con fallas', 'Dañado', 'No evaluado'];

return [
    'computo' => [
        'name' => 'Equipos de cómputo',
        'sheet_names' => ['equiposdecomputo', 'inventariodeequiposdecomputo', 'computo'],
        'headings' => ['hostname', 'nombredelhost', 'nombredelequipo', 'idactivo', 'serie'],
        'columns' => [
            $text('asset', 'ID Activo'),
            $text('sn', 'Hostname'),
            $list('type', 'Tipo', ['Laptop', 'Escritorio', 'All-in-One', 'Mini PC', 'Estación de trabajo', 'Servidor', 'Celular', 'Tableta', 'Otro']),
            $list('brand', 'Marca', ['LENOVO', 'HP', 'Dell', 'ASUS', 'Acer', 'Apple', 'Coolby', 'Microsoft', 'MSI', 'Samsung', 'Otro']),
            $text('model', 'Modelo'),
            $text('serial', 'Serie'),
            $text('owner', 'Responsable'),
            $text('cpu', 'CPU'),
            $list('ram', 'RAM', ['4GB', '8GB', '12GB', '16GB', '24GB', '32GB', '64GB', '128GB', 'Otro']),
            $list('storage', 'Almacenamiento', ['128', '256', '500', '512', '1000', '1024', '2000', '2048', '4096', 'Otro']),
            $list('os', 'SO', ['Windows 10 Home', 'Windows 10 Pro', 'Windows 10 Enterprise', 'Windows 11 Home', 'Windows 11 Pro', 'Windows 11 Enterprise', 'macOS', 'Linux', 'Android', 'iOS', 'Otro']),
            $text('ip', 'IP'),
            $list('assignment', 'Estado de asignación', $assigned),
        ],
    ],
    'terminales' => [
        'name' => 'Terminales',
        'sheet_names' => ['terminales', 'inventariodeterminales'],
        'headings' => ['sn', 'seriesn', 'serie', 'numerodeserie', 'numeroserie', 'serial', 'serialnumber', 'noserie'],
        'columns' => [
            $text('asset', 'ID Activo'),
            $list('type', 'Tipo de terminal', ['Terminal de pago', 'Terminal POS', 'Comandera', 'Otro']),
            $list('brand', 'Marca', ['PAX', 'Ingenico', 'Verifone', 'Sunmi', 'Newland', 'Castles', 'Otro']),
            $text('model', 'Modelo'),
            $text('sn', 'Serie (S/N)'),
            $text('device', 'ID de dispositivo'),
            $text('owner', 'Responsable'),
            $text('location', 'Ubicación'),
            $list('provider', 'Proveedor de pago', ['NetPay', 'Clip', 'Mercado Pago', 'BBVA', 'Santander', 'Otro', 'No aplica']),
            $list('connection', 'Conectividad', ['Wi-Fi', 'Ethernet', 'Datos móviles', 'Bluetooth', 'USB', 'Mixta', 'Otro']),
            $list('assignment', 'Estado de asignación', $assigned),
            $list('condition', 'Estado físico', $condition),
            $text('notes', 'Comentarios'),
        ],
    ],
    'software' => [
        'name' => 'Software',
        'sheet_names' => ['inventariodesoftware', 'software'],
        'headings' => ['nombre', 'nombredelsoftware', 'software', 'id'],
        'columns' => [
            $text('code', 'ID'),
            $text('sn', 'Nombre'),
            $list('type', 'Tipo de software', ['Sistema operativo', 'Ofimática y productividad', 'Comunicación y colaboración', 'Seguridad informática', 'Software de gestión', 'Desarrollo de software', 'Bases de datos', 'Controladores y utilidades', 'Navegadores web', 'Otro']),
            $text('owner', 'Responsable'),
            $text('location', 'Ubicación'),
            $list('criticality', 'Criticidad', ['Baja', 'Media', 'Alta', 'Crítica']),
            $text('owner_secondary', 'Responsable (2)'),
            $date('acquired', 'Fecha de adquisición'),
            $date('expiration', 'Fecha de expiración'),
            $text('notes', 'Comentarios'),
        ],
    ],
    'otros' => [
        'name' => 'Otros equipos',
        'sheet_names' => ['otrosequipos', 'inventariodeotrosequipos'],
        'headings' => ['identificadoretiqueta', 'idactivo', 'identificador', 'seriesn', 'serie'],
        'columns' => [
            $text('asset', 'ID Activo'),
            $list('type', 'Tipo de equipo', ['Monitor', 'Impresora', 'Escáner', 'Router', 'Switch', 'Access point', 'UPS', 'Teléfono', 'Tableta', 'Teclado', 'Mouse', 'Docking station', 'Otro']),
            $text('brand', 'Marca'),
            $text('model', 'Modelo'),
            $text('serial', 'Serie (S/N)'),
            $text('sn', 'Identificador / etiqueta'),
            $text('owner', 'Responsable'),
            $text('location', 'Ubicación'),
            $list('connection', 'Conectividad', ['USB', 'Ethernet', 'Wi-Fi', 'Bluetooth', 'HDMI', 'DisplayPort', 'Mixta', 'No aplica', 'Otro']),
            $date('acquired', 'Fecha de adquisición'),
            $list('assignment', 'Estado de asignación', $assigned),
            $list('condition', 'Estado físico', $condition),
            $text('notes', 'Comentarios'),
        ],
    ],
];
