<?php
require 'db_connect.php'; // Menggunakan koneksi yang sama

$method = $_SERVER['REQUEST_METHOD'];

try {
    switch ($method) {
        // --- READ (Wajib ada ?course_id=...) ---
        case 'GET':
            if (empty($_GET['course_id'])) {
                http_response_code(400);
                echo json_encode(['error' => 'ID mata kuliah dibutuhkan.']);
                exit();
            }
            $course_id = $_GET['course_id'];
            
            $stmt = $pdo->prepare("SELECT * FROM materi WHERE course_id = ? ORDER BY created_at DESC");
            $stmt->execute([$course_id]);
            $materi = $stmt->fetchAll();
            echo json_encode($materi);
            break;

        // --- CREATE (Wajib ada course_id) ---
        case 'POST':
            $data = json_decode(file_get_contents('php://input'), true);
            
            if (empty($data['title']) || empty($data['course_id'])) {
                http_response_code(400);
                echo json_encode(['error' => 'Judul dan ID mata kuliah wajib diisi.']);
                exit();
            }

            $sql = "INSERT INTO materi (course_id, title, content) VALUES (?, ?, ?)";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$data['course_id'], $data['title'], $data['content'] ?? '']);
            
            http_response_code(201);
            echo json_encode(['message' => 'Materi berhasil ditambahkan.']);
            break;

        // --- UPDATE (Sama seperti notes_api) ---
        case 'PUT':
            $data = json_decode(file_get_contents('php://input'), true);
            if (empty($data['id']) || empty($data['title'])) {
                http_response_code(400);
                echo json_encode(['error' => 'Data tidak lengkap untuk update.']);
                exit();
            }
            $sql = "UPDATE materi SET title = ?, content = ? WHERE id = ?";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$data['title'], $data['content'] ?? '', $data['id']]);
            echo json_encode(['message' => 'Materi berhasil diupdate.']);
            break;

        // --- DELETE (Sama seperti notes_api) ---
        case 'DELETE':
            if (empty($_GET['id'])) {
                http_response_code(400);
                echo json_encode(['error' => 'ID materi dibutuhkan.']);
                exit();
            }
            $id = $_GET['id'];
            $sql = "DELETE FROM materi WHERE id = ?";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$id]);
            echo json_encode(['message' => 'Materi berhasil dihapus.']);
            break;

        default:
            http_response_code(405);
            echo json_encode(['error' => 'Metode tidak diizinkan.']);
            break;
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
?>