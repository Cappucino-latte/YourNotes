'use client';

// Impor komponen layout Chakra
// MENJADI 2 baris ini
import { Container, Heading, Text } from '@chakra-ui/layout';
import { Tabs, TabList, Tab, TabPanels, TabPanel } from '@chakra-ui/tabs';
// Impor manajer Anda
import CourseManager from '../components/CourseManager';
import NoteManager from '../components/NoteManager';

export default function Home() {
  return (
    // 'Container' memberi padding dan 'max-width' secara otomatis
    <Container maxW="container.lg" py={8}>
      <Heading as="h1" size="xl" mb={2} color="blue.700">
        Mynotes
      </Heading>
      <Text fontSize="lg" color="gray.600" mb={8}>
        Dibuat dengan Next.js, XAMPP, dan Chakra UI
      </Text>

      {/* Komponen Tabs Chakra */}
      <Tabs isFitted variant="enclosed" colorScheme="blue">
        <TabList>
          <Tab _selected={{ color: 'white', bg: 'blue.500' }}>Mata Kuliah</Tab>
          <Tab _selected={{ color: 'white', bg: 'blue.500' }}>Catatan Pribadi</Tab>
        </TabList>

        <TabPanels>
          <TabPanel>
            {/* Muat komponen CourseManager di sini */}
            <CourseManager />
          </TabPanel>
          <TabPanel>
            {/* Muat komponen NoteManager di sini */}
            <NoteManager />
          </TabPanel>
        </TabPanels>
      </Tabs>
    </Container>
  );
}