<?php
require 'db_connect.php';

$method = $_SERVER['REQUEST_METHOD'];

try {
    switch ($method) {
        // --- READ ---
        case 'GET':
            $stmt = $pdo->query("SELECT * FROM courses ORDER BY course_name ASC");
            $courses = $stmt->fetchAll();
            echo json_encode($courses);
            break;

        // --- CREATE ---
        case 'POST':
            $data = json_decode(file_get_contents('php://input'), true);
            
            if (empty($data['course_name']) || empty($data['instructor'])) {
                http_response_code(400);
                echo json_encode(['error' => 'Nama mata kuliah dan instruktur wajib diisi.']);
                exit();
            }

            $sql = "INSERT INTO courses (course_name, instructor, schedule) VALUES (?, ?, ?)";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$data['course_name'], $data['instructor'], $data['schedule'] ?? '']);
            
            http_response_code(201);
            echo json_encode(['message' => 'Mata kuliah berhasil ditambahkan.']);
            break;

        // --- UPDATE ---
        case 'PUT':
            $data = json_decode(file_get_contents('php://input'), true);

            if (empty($data['id']) || empty($data['course_name']) || empty($data['instructor'])) {
                http_response_code(400);
                echo json_encode(['error' => 'Data tidak lengkap untuk update.']);
                exit();
            }

            $sql = "UPDATE courses SET course_name = ?, instructor = ?, schedule = ? WHERE id = ?";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$data['course_name'], $data['instructor'], $data['schedule'] ?? '', $data['id']]);
            
            echo json_encode(['message' => 'Mata kuliah berhasil diupdate.']);
            break;

        // --- DELETE ---
        case 'DELETE':
            // Ambil 'id' dari query string, misal: .../courses_api.php?id=5
            if (empty($_GET['id'])) {
                http_response_code(400);
                echo json_encode(['error' => 'ID mata kuliah dibutuhkan.']);
                exit();
            }
            
            $id = $_GET['id'];
            $sql = "DELETE FROM courses WHERE id = ?";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$id]);
            
            echo json_encode(['message' => 'Mata kuliah berhasil dihapus.']);
            break;

        default:
            http_response_code(405); // Method Not Allowed
            echo json_encode(['error' => 'Metode tidak diizinkan.']);
            break;
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
?>