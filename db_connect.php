<?php
// Izinkan akses dari server Next.js Anda
header("Access-Control-Allow-Origin: http://localhost:3000");
// Izinkan semua metode HTTP yang akan kita gunakan
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
// Izinkan header yang diperlukan
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
// Tentukan tipe konten sebagai JSON
header("Content-Type: application/json; charset=UTF-8");

// Handle pre-flight request (OPTIONS)
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}


// Konfigurasi Database
$host = 'localhost';
$db   = 'app_catatan';
$user = 'root'; // User default XAMPP
$pass = '';      // Password default XAMPP
$charset = 'utf8mb4';

$dsn = "mysql:host=$host;dbname=$db;charset=$charset";
$options = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
];

try {
    $pdo = new PDO($dsn, $user, $pass, $options);
} catch (\PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Koneksi database gagal: ' . $e->getMessage()]);
    exit();
}
?>