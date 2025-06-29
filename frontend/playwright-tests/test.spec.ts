import { test, expect, request } from '@playwright/test';

test.describe('Notes Application Frontend Tests', () => {
  test.beforeAll(async () => {
    const context = await request.newContext();
    const baseUrl = 'http://localhost:3001';
    const healthEndpoint = '/health';
    const maxRetries = 30;
    const retryDelay = 2000; // 2 seconds
    
    console.log('Waiting for server to be ready...');
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const response = await context.get(`${baseUrl}${healthEndpoint}`);
        
        if (response.ok()) {
          console.log(`Server is ready! Health check passed on attempt ${attempt}`);
          await response.dispose();
          await context.dispose();
          return;
        }
        
        console.log(`Health check failed on attempt ${attempt}. Status: ${response.status()}`);
        await response.dispose();
        
      } catch (error) {
        console.log(`Health check attempt ${attempt} failed with error: ${error.message}`);
      }
      
      if (attempt < maxRetries) {
        console.log(`Waiting ${retryDelay}ms before retry...`);
        await new Promise(resolve => setTimeout(resolve, retryDelay));
      }
    }
    
    await context.dispose();
    throw new Error(`Server health check failed after ${maxRetries} attempts. Make sure the server is running on ${baseUrl}`);
  });
  
  test.beforeEach(async ({ page }) => {
    // Navigate to the app before each test
    await page.goto('/');
    // Wait for the initial load
    await page.waitForSelector('.notes-container');
    // Clear any existing data
    await page.evaluate(() => {
      localStorage.clear();
    });
  });

  test('should show correct buttons when not logged in', async ({ page }) => {
    // Verify login and create user buttons are visible when not logged in
    await expect(page.getByTestId('go_to_login_button')).toBeVisible();
    await expect(page.getByTestId('go_to_create_user_button')).toBeVisible();
    
    // Verify add note button is not visible when not logged in
    await expect(page.getByTestId('add_new_note')).not.toBeVisible();
    
    // Verify any existing notes don't show edit/delete buttons
    const notes = page.locator('[data-testid^="note-"]');
    const noteCount = await notes.count();
    
    if (noteCount > 0) {
      const firstNote = notes.first();
      await expect(firstNote.getByTestId(/^edit-/)).not.toBeVisible();
      await expect(firstNote.getByTestId(/^delete-/)).not.toBeVisible();
    }
  });
});
