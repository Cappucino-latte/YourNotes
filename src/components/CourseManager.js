'use client';
import { useState, useEffect } from 'react';

// Impor semua komponen Chakra yang akan kita gunakan
// MENJADI 1 BLOK impor ini
// MENJADI SEMUA IMPOR INI
import { Box, VStack, HStack, Heading, Text, Divider } from '@chakra-ui/layout';
import { Button } from '@chakra-ui/button';
import { FormControl, FormLabel } from '@chakra-ui/form-control';
import { Input } from '@chakra-ui/input';
import { Spinner } from '@chakra-ui/spinner';
import { Alert, AlertIcon } from '@chakra-ui/alert';
import { useDisclosure } from '@chakra-ui/hooks';
import {
  Modal, ModalOverlay, ModalContent, ModalHeader, ModalFooter, ModalBody, ModalCloseButton,
} from '@chakra-ui/modal';
import { Textarea } from '@chakra-ui/textarea';

// URL API tetap sama
const COURSE_API_URL = 'http://localhost/app_catatan/courses_api.php';
const MATERI_API_URL = 'http://localhost/app_catatan/materi_api.php';

export default function CourseManager() {
  // === STATE (TIDAK BERUBAH) ===
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newCourse, setNewCourse] = useState({ name: '', instructor: '', schedule: '' });
  
  // State untuk Edit Mata Kuliah
  const [currentCourse, setCurrentCourse] = useState(null);

  // State untuk Materi (Modal)
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [materi, setMateri] = useState([]);
  const [loadingMateri, setLoadingMateri] = useState(false);
  const [newMateri, setNewMateri] = useState({ title: '', content: '' });

  // Chakra 'useDisclosure' hook untuk mengelola state Buka/Tutup Modal
  const { isOpen: isMateriModalOpen, onOpen: onMateriModalOpen, onClose: onMateriModalClose } = useDisclosure();
  const { isOpen: isEditModalOpen, onOpen: onEditModalOpen, onClose: onEditModalClose } = useDisclosure();


  // === FUNGSI LOGIKA (TIDAK BANYAK BERUBAH) ===

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const res = await fetch(COURSE_API_URL);
      if (!res.ok) throw new Error('Gagal mengambil data mata kuliah');
      const data = await res.json();
      setCourses(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleNewCourseChange = (e) => {
    const { name, value } = e.target;
    setNewCourse(prev => ({ ...prev, [name]: value }));
  };

  const handleEditCourseChange = (e) => {
    const { name, value } = e.target;
    setCurrentCourse(prev => ({ ...prev, [name]: value }));
  };

  const handleCourseSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(COURSE_API_URL, {
        method: 'POST',
        body: JSON.stringify({
          course_name: newCourse.name,
          instructor: newCourse.instructor,
          schedule: newCourse.schedule,
        }),
      });
      if (!res.ok) throw new Error('Gagal menambah mata kuliah');
      setNewCourse({ name: '', instructor: '', schedule: '' });
      fetchCourses();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleCourseDelete = async (id) => {
    if (!window.confirm('YAKIN HAPUS MATA KULIAH? Semua materi terkait akan ikut terhapus!')) return;
    try {
      await fetch(`${COURSE_API_URL}?id=${id}`, { method: 'DELETE' });
      fetchCourses();
    } catch (err) {
      alert(err.message);
    }
  };

  const openEditCourseForm = (course) => {
    setCurrentCourse({
      id: course.id,
      course_name: course.course_name,
      instructor: course.instructor,
      schedule: course.schedule,
    });
    onEditModalOpen(); // Buka modal edit
  };

  const handleCourseUpdate = async (e) => {
    e.preventDefault();
    try {
      await fetch(COURSE_API_URL, {
        method: 'PUT',
        body: JSON.stringify(currentCourse),
      });
      onEditModalClose(); // Tutup modal edit
      setCurrentCourse(null);
      fetchCourses();
    } catch (err) {
      alert(err.message);
    }
  };

  // --- Fungsi Materi ---
  const fetchMateri = async (courseId) => {
    try {
      setLoadingMateri(true);
      setMateri([]);
      const res = await fetch(`${MATERI_API_URL}?course_id=${courseId}`);
      const data = await res.json();
      setMateri(data);
    } catch (err) {
      alert(err.message);
    } finally {
      setLoadingMateri(false);
    }
  };

  const openMateriModal = (course) => {
    setSelectedCourse(course);
    fetchMateri(course.id);
    onMateriModalOpen(); // Buka modal materi
  };

  const closeMateriModal = () => {
    onMateriModalClose(); // Tutup modal materi
    setSelectedCourse(null);
    setMateri([]);
    setNewMateri({ title: '', content: '' });
  };

  const handleNewMateriChange = (e) => {
    const { name, value } = e.target;
    setNewMateri(prev => ({ ...prev, [name]: value }));
  };

  const handleMateriSubmit = async (e) => {
    e.preventDefault();
    try {
      await fetch(MATERI_API_URL, {
        method: 'POST',
        body: JSON.stringify({ ...newMateri, course_id: selectedCourse.id }),
      });
      setNewMateri({ title: '', content: '' });
      fetchMateri(selectedCourse.id);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleMateriDelete = async (materiId) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus materi ini?')) return;
    try {
      await fetch(`${MATERI_API_URL}?id=${materiId}`, { method: 'DELETE' });
      fetchMateri(selectedCourse.id);
    } catch (err) {
      alert(err.message);
    }
  };


  // ===================================
  // === RENDER / TAMPILAN (CHAKRA UI) ===
  // ===================================

  if (loading) return <Spinner size="xl" color="blue.500" />;
  if (error) return <Alert status="error"><AlertIcon />{error}</Alert>;

  return (
    // VStack = Vertical Stack, memberi jarak otomatis
    <VStack spacing={8} align="stretch">
      {/* --- FORM TAMBAH MATA KULIAH --- */}
      <Box as="form" onSubmit={handleCourseSubmit} p={6} borderWidth="1px" borderRadius="lg" shadow="sm">
        <Heading size="lg" mb={4}>Tambah Mata Kuliah Baru</Heading>
        <VStack spacing={4}>
          <FormControl isRequired>
            <FormLabel>Nama Mata Kuliah</FormLabel>
            <Input
              name="name"
              placeholder="cth: Pemrograman Web"
              value={newCourse.name}
              onChange={handleNewCourseChange}
            />
          </FormControl>
          <FormControl isRequired>
            <FormLabel>Dosen</FormLabel>
            <Input
              name="instructor"
              placeholder="cth: Dr. Budi"
              value={newCourse.instructor}
              onChange={handleNewCourseChange}
            />
          </FormControl>
          <FormControl>
            <FormLabel>Jadwal</FormLabel>
            <Input
              name="schedule"
              placeholder="cth: Senin 10:00 - 12:00"
              value={newCourse.schedule}
              onChange={handleNewCourseChange}
            />
          </FormControl>
          <Button type="submit" colorScheme="blue" alignSelf="flex-start">
            Tambah Mata Kuliah
          </Button>
        </VStack>
      </Box>

      <Divider />

      {/* --- DAFTAR MATA KULIAH --- */}
      <Box>
        <Heading size="lg" mb={4}>Daftar Mata Kuliah</Heading>
        <VStack spacing={4} align="stretch">
          {courses.length > 0 ? (
            courses.map((course) => (
              // 'Box' ini berfungsi sebagai 'item-card' Anda
              <Box key={course.id} p={5} borderWidth="1px" borderRadius="lg" shadow="sm">
                <Heading size="md">{course.course_name}</Heading>
                <Text fontSize="md" color="gray.600">Dosen: {course.instructor}</Text>
                <Text fontSize="sm" color="gray.500">Jadwal: {course.schedule || 'Belum diatur'}</Text>
                {/* HStack = Horizontal Stack, untuk tombol-tombol */}
                <HStack spacing={3} mt={4}>
                  <Button colorScheme="blue" size="sm" onClick={() => openMateriModal(course)}>
                    Catat Materi
                  </Button>
                  <Button colorScheme="gray" size="sm" onClick={() => openEditCourseForm(course)}>
                    Edit
                  </Button>
                  <Button colorScheme="red" size="sm" onClick={() => handleCourseDelete(course.id)}>
                    Hapus
                  </Button>
                </HStack>
              </Box>
            ))
          ) : (
            <Text color="gray.500">Belum ada mata kuliah yang ditambahkan.</Text>
          )}
        </VStack>
      </Box>

      {/* =================================== */}
      {/* === MODAL EDIT MATA KULIAH === */}
      {/* =================================== */}
      {currentCourse && (
        <Modal isOpen={isEditModalOpen} onClose={onEditModalClose} isCentered>
          <ModalOverlay />
          <ModalContent as="form" onSubmit={handleCourseUpdate}>
            <ModalHeader>Edit Mata Kuliah</ModalHeader>
            <ModalCloseButton />
            <ModalBody>
              <VStack spacing={4}>
                <FormControl isRequired>
                  <FormLabel>Nama Mata Kuliah</FormLabel>
                  <Input name="course_name" value={currentCourse.course_name} onChange={handleEditCourseChange} />
                </FormControl>
                <FormControl isRequired>
                  <FormLabel>Dosen</FormLabel>
                  <Input name="instructor" value={currentCourse.instructor} onChange={handleEditCourseChange} />
                </FormControl>
                <FormControl>
                  <FormLabel>Jadwal</FormLabel>
                  <Input name="schedule" value={currentCourse.schedule} onChange={handleEditCourseChange} />
                </FormControl>
              </VStack>
            </ModalBody>
            <ModalFooter>
              <Button colorScheme="gray" mr={3} onClick={onEditModalClose}>
                Batal
              </Button>
              <Button colorScheme="blue" type="submit">Update</Button>
            </ModalFooter>
          </ModalContent>
        </Modal>
      )}

      {/* =================================== */}
      {/* === MODAL UNTUK MATERI KULIAH === */}
      {/* =================================== */}
      {selectedCourse && (
        <Modal isOpen={isMateriModalOpen} onClose={closeMateriModal} isCentered size="xl">
          <ModalOverlay />
          <ModalContent>
            <ModalHeader>Materi untuk: {selectedCourse.course_name}</ModalHeader>
            <ModalCloseButton />
            <ModalBody>
              <VStack spacing={6} align="stretch">
                {/* Form Tambah Materi */}
                <Box as="form" onSubmit={handleMateriSubmit}>
                  <Heading size="md" mb={3}>Tambah Materi Baru</Heading>
                  <VStack spacing={3}>
                    <FormControl isRequired>
                      <FormLabel>Judul Materi</FormLabel>
                      <Input name="title" value={newMateri.title} onChange={handleNewMateriChange} />
                    </FormControl>
                    <FormControl>
                      <FormLabel>Isi Catatan</FormLabel>
                      <Textarea name="content" value={newMateri.content} onChange={handleNewMateriChange} />
                    </FormControl>
                    <Button type="submit" colorScheme="blue" alignSelf="flex-start">Simpan Materi</Button>
                  </VStack>
                </Box>
                
                <Divider />

                {/* Daftar Materi */}
                <Box>
                  <Heading size="md" mb={3}>Daftar Materi</Heading>
                  {loadingMateri ? (
                    <Spinner />
                  ) : (
                    <VStack spacing={3} align="stretch">
                      {materi.length > 0 ? materi.map(m => (
                        <Box key={m.id} p={3} bg="gray.50" borderRadius="md">
                          <HStack justify="space-between">
                            <Box>
                              <Heading size="sm">{m.title}</Heading>
                              <Text fontSize="sm" color="gray.600" mt={1}>{m.content}</Text>
                            </Box>
                            <Button size="xs" colorScheme="red" onClick={() => handleMateriDelete(m.id)}>
                              Hapus
                            </Button>
                          </HStack>
                        </Box>
                      )) : <Text color="gray.500">Belum ada materi.</Text>}
                    </VStack>
                  )}
                </Box>
              </VStack>
            </ModalBody>
            <ModalFooter>
              <Button colorScheme="gray" onClick={closeMateriModal}>Tutup</Button>
            </ModalFooter>
          </ModalContent>
        </Modal>
      )}
    </VStack>
  );
}