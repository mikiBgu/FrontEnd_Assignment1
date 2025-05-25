import { test, expect, request } from '@playwright/test';

test.describe('Notes Application Frontend Tests', () => {
  // test.beforeAll(async () => {
  //   const context = await request.newContext();
  //   const response = await context.get(`${'http://localhost:3001'}${'/health'}`);
  //   if (response.ok()){
  //     console.log("Passed health check!")
  //   }
  //   await response.dispose();
  // })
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
    // Clear any existing notes
    await page.evaluate(() => {
      localStorage.clear();
    });
  });
  

  test('should create, edit, delete a note and test pagination', async ({ page }) => {
    // Step 1: Create a new note
    await page.getByTestId('add_new_note').click();
    await page.waitForSelector('[data-testid="note-form-overlay"]');

    // Fill in the note form
    await page.getByTestId('text_input_new_note').fill('Test Note');
    await page.getByTestId('author_name_new_note').fill('Test Author');
    await page.getByTestId('author_email_new_note').fill('test@example.com');
    await page.getByTestId('content_new_note').fill('This is a test note content');

    // Save the note
    await page.getByTestId('text_input_save_new_note').click();
    await page.waitForSelector('[data-testid="note-form-overlay"]', { state: 'hidden' });
    await page.waitForTimeout(1000);

    // Verify the note was created
    const noteElement = page.getByTestId(/^note-/).first();
    await expect(noteElement).toBeVisible({ timeout: 10000 });
    await expect(noteElement.getByRole('heading', { name: 'Test Note' })).toBeVisible({ timeout: 10000 });
    await expect(noteElement.getByText('By Test Author')).toBeVisible({ timeout: 10000 });
    await expect(noteElement.getByText('This is a test note content')).toBeVisible({ timeout: 10000 });

    // Step 2: Edit the note
    const noteId = await noteElement.getAttribute('data-testid');
    if (!noteId) throw new Error('Note ID not found');
    const cleanNoteId = noteId.replace('note-', '');

    await page.getByTestId(`edit-${cleanNoteId}`).click();
    await page.waitForSelector('[data-testid="note-form-overlay"]');

    await page.getByTestId(`text_input-${cleanNoteId}`).fill('Updated Note');
    await page.getByTestId(`content-${cleanNoteId}`).fill('Updated content');
    await page.getByTestId(`text_input_save-${cleanNoteId}`).click();

    await page.waitForSelector('[data-testid="note-form-overlay"]', { state: 'hidden' });
    await page.waitForTimeout(1000);

    // Verify the note was updated
    const updatedNote = page.getByTestId(`note-${cleanNoteId}`);
    await expect(updatedNote).toBeVisible({ timeout: 10000 });
    await expect(updatedNote.getByRole('heading', { name: 'Updated Note' })).toBeVisible({ timeout: 10000 });
    await expect(updatedNote.getByText('Updated content')).toBeVisible({ timeout: 10000 });

    // Step 3: Delete the note
    await page.getByTestId(`delete-${cleanNoteId}`).click();
    await page.waitForSelector('[data-testid="confirmation-dialog"]');
    await page.getByTestId('confirm-delete').click();
    await page.waitForSelector('[data-testid="confirmation-dialog"]', { state: 'hidden' });
    await page.waitForTimeout(1000);

    // Verify the note was deleted
    await expect(page.getByTestId(`note-${cleanNoteId}`)).not.toBeVisible({ timeout: 10000 });

    // Step 4: Test pagination with existing notes
    // First, get the current number of notes
    const currentNotesCount = await page.locator('[data-testid^="note-"]').count();
    
    // Create additional notes if needed to test pagination
    const notesToCreate = Math.max(0, 5 - currentNotesCount); // Ensure we have at least 5 notes
    for (let i = 0; i < notesToCreate; i++) {
      await page.getByTestId('add_new_note').click();
      await page.waitForSelector('[data-testid="note-form-overlay"]');
      await page.getByTestId('text_input_new_note').fill(`Note ${i + 1}`);
      await page.getByTestId('content_new_note').fill(`Content for note ${i + 1}`);
      await page.getByTestId('text_input_save_new_note').click();
      await page.waitForSelector('[data-testid="note-form-overlay"]', { state: 'hidden' });
      await page.waitForTimeout(1000);
    }

    // Get the final count of notes
    const totalNotes = await page.locator('[data-testid^="note-"]').count();
    
    // Only test pagination if we have more than 4 notes
    if (totalNotes > 4) {
      // Verify pagination controls are visible
      await expect(page.getByTestId('pagination-controls')).toBeVisible({ timeout: 10000 });
      await expect(page.getByTestId('next-page')).toBeVisible({ timeout: 10000 });
      await expect(page.getByTestId('prev-page')).toBeVisible({ timeout: 10000 });

      // Click next page
      await page.getByTestId('next-page').click();
      await page.waitForTimeout(1000);

      // Verify we're on the second page
      const secondPageNote = page.getByTestId(/^note-/).first();
      await expect(secondPageNote).toBeVisible({ timeout: 10000 });

      // Click previous page
      await page.getByTestId('prev-page').click();
      await page.waitForTimeout(1000);

      // Verify we're back on the first page
      const firstPageNote = page.getByTestId(/^note-/).first();
      await expect(firstPageNote).toBeVisible({ timeout: 10000 });
    }
  });
});
