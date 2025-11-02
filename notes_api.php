<?php
require 'db_connect.php';

$method = $_SERVER['REQUEST_METHOD'];

try {
    switch ($method) {
        // --- READ ---
        case 'GET':
            $stmt = $pdo->query("SELECT * FROM notes ORDER BY created_at DESC");
            $notes = $stmt->fetchAll();
            echo json_encode($notes);
            break;

        // --- CREATE ---
        case 'POST':
            $data = json_decode(file_get_contents('php://input'), true);
            
            if (empty($data['title'])) {
                http_response_code(400);
                echo json_encode(['error' => 'Judul catatan wajib diisi.']);
                exit();
            }

            $sql = "INSERT INTO notes (title, content) VALUES (?, ?)";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$data['title'], $data['content'] ?? '']);
            
            http_response_code(201);
            echo json_encode(['message' => 'Catatan berhasil ditambahkan.']);
            break;

        // --- UPDATE ---
        case 'PUT':
            $data = json_decode(file_get_contents('php://input'), true);

            if (empty($data['id']) || empty($data['title'])) {
                http_response_code(400);
                echo json_encode(['error' => 'Data tidak lengkap untuk update.']);
                exit();
            }

            $sql = "UPDATE notes SET title = ?, content = ? WHERE id = ?";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$data['title'], $data['content'] ?? '', $data['id']]);
            
            echo json_encode(['message' => 'Catatan berhasil diupdate.']);
            break;

        // --- DELETE ---
        case 'DELETE':
            if (empty($_GET['id'])) {
                http_response_code(400);
                echo json_encode(['error' => 'ID catatan dibutuhkan.']);
                exit();
            }
            
            $id = $_GET['id'];
            $sql = "DELETE FROM notes WHERE id = ?";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$id]);
            
            echo json_encode(['message' => 'Catatan berhasil dihapus.']);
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