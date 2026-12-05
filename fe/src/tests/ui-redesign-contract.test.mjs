import { test, describe } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// Luôn lấy đường dẫn tuyệt đối tới fe/src bất kể cwd
const feSrcDir = path.resolve(__dirname, '..');

describe('TDD Red/Green: Verification of SPEC-FULL-APP-REDESIGN-2026', () => {

  describe('1. Static Code Analysis & AI Artifact Elimination (Anti-AI Template Guard)', () => {
    test('Zero Sparkles icon in all UI modules', () => {
      const allFiles = [];

      function walkDir(dir) {
        const entries = fs.readdirSync(dir, { withFileTypes: true });
        for (const entry of entries) {
          const fullPath = path.join(dir, entry.name);
          if (entry.isDirectory()) {
            walkDir(fullPath);
          } else if (/\.(tsx|ts|jsx|js)$/.test(entry.name)) {
            allFiles.push(fullPath);
          }
        }
      }

      walkDir(feSrcDir);
      assert.ok(allFiles.length > 50, 'Frontend source files must be indexed');

      const filesWithSparkles = [];
      for (const file of allFiles) {
        const content = fs.readFileSync(file, 'utf-8');
        if (content.includes('Sparkles') && !file.includes('tester') && !file.includes('.test.')) {
          filesWithSparkles.push(file);
        }
      }

      assert.deepStrictEqual(
        filesWithSparkles,
        [],
        `CẤM icon Sparkles trong giao diện: tìm thấy trong ${filesWithSparkles.join(', ')}`
      );
    });
  });

  describe('2. Design System Neo-Heritage Tokens & Alignment Contracts', () => {
    test('TourGuideDashboard must follow max-w-7xl alignment', () => {
      const dashboardPath = path.join(feSrcDir, 'modules/tour-guide/pages/TourGuideDashboard.tsx');
      assert.ok(fs.existsSync(dashboardPath), 'TourGuideDashboard.tsx must exist');
      const content = fs.readFileSync(dashboardPath, 'utf-8');

      // Phải sử dụng container max-w-7xl đồng trục với MainLayout
      assert.ok(
        content.includes('max-w-7xl'),
        'TourGuideDashboard phải sử dụng max-w-7xl mx-auto để đồng trục 100% với Header MainLayout'
      );
      assert.ok(
        !content.includes('max-w-6xl'),
        'TourGuideDashboard không được sử dụng max-w-6xl gây lệch lề'
      );
    });

    test('SessionCard must have flex-col justify-between h-full for equal card height', () => {
      const cardPath = path.join(feSrcDir, 'modules/tour-guide/components/session-card.tsx');
      assert.ok(fs.existsSync(cardPath), 'session-card.tsx must exist');
      const content = fs.readFileSync(cardPath, 'utf-8');

      assert.ok(
        content.includes('flex flex-col justify-between h-full'),
        'SessionCard phải có flex flex-col justify-between h-full để cân bằng chiều cao và ghim chân nút'
      );
    });
  });

  describe('3. Phase 1 Verification: Story-First & Neo-Heritage Museum Landing', () => {
    test('Landing Page must incorporate Neo-Heritage Museum aesthetic & No SaaS Gradient', () => {
      const landingPath = path.join(feSrcDir, 'modules/home/pages/HeritageMuseumLandingPage.tsx');
      assert.ok(fs.existsSync(landingPath), 'HeritageMuseumLandingPage.tsx must exist');
      const content = fs.readFileSync(landingPath, 'utf-8');

      // Palette Neo-Heritage giờ được chuẩn hóa thành hệ token heritage.* (indigo/paper/paperWarm/red)
      // thay cho hex literal rải rác — nguồn chuẩn đặt duy nhất tại tailwind.config.js.
      const hasHeritageToken =
        content.includes('text-heritage-indigo') ||
        content.includes('bg-heritage-paperWarm') ||
        content.includes('bg-heritage-paper') ||
        content.includes('text-heritage-red');
      assert.ok(hasHeritageToken, 'Landing Page phải sử dụng token bảng màu Tân Di Sản Đông Dương (heritage.*)');

      // Nguồn token phải giữ đúng giá trị DESIGN.md (Men Lam, Giấy Dó, Đỏ Son)
      const twConfigPath = path.join(feSrcDir, '..', 'tailwind.config.js');
      assert.ok(fs.existsSync(twConfigPath), 'tailwind.config.js must exist');
      const twContent = fs.readFileSync(twConfigPath, 'utf-8');
      assert.ok(twContent.includes("indigo: '#1A365D'"), 'tailwind.config phải giữ Men Lam #1A365D (DESIGN.md)');
      assert.ok(twContent.includes("paper: '#FDFBF7'"), 'tailwind.config phải giữ Giấy Dó #FDFBF7 (DESIGN.md)');
      assert.ok(twContent.includes("red: '#8B1E1E'"), 'tailwind.config phải giữ Đỏ Son #8B1E1E (DESIGN.md)');

      // Lệnh cấm dải màu gradient SaaS trên Landing (AGENTS §8)
      assert.ok(
        !content.includes('from-blue-600') && !content.includes('via-indigo-600') && !content.includes('to-violet-600'),
        'Landing không được dùng dải màu gradient kiểu SaaS'
      );
    });

    test('Product Card must support artisan attribution and provenance', () => {
      const productCardPath = path.join(feSrcDir, 'modules/ecommerce/components/ProductCard.tsx');
      assert.ok(fs.existsSync(productCardPath), 'ProductCard.tsx must exist');
      const content = fs.readFileSync(productCardPath, 'utf-8');

      // Thẻ tác phẩm phải hiển thị tên nghệ nhân hoặc nguồn gốc xuất xứ di sản
      const hasProvenance = content.includes('artisan') || content.includes('craft') || content.includes('Nghệ nhân');
      assert.ok(hasProvenance, 'ProductCard phải tôn vinh Nghệ nhân hoặc Làng nghề');
    });
  });
});
