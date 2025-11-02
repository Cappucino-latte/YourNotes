<?php
require 'db_connect.php';

// Ambil data JSON yang dikirim dari Next.js
$data = json_decode(file_get_contents('php://input'), true);

// Validasi sederhana
if (empty($data['course_name']) || empty($data['instructor'])) {
    http_response_code(400); // Bad Request
    echo json_encode(['error' => 'Nama mata kuliah dan instruktur wajib diisi.']);
    exit();
}

$course_name = $data['course_name'];
$instructor = $data['instructor'];
$schedule = $data['schedule'] ?? ''; // Jadwal opsional

try {
    $sql = "INSERT INTO courses (course_name, instructor, schedule) VALUES (?, ?, ?)";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$course_name, $instructor, $schedule]);
    
    http_response_code(201); // Created
    echo json_encode(['message' => 'Mata kuliah berhasil ditambahkan.']);
    
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
?>