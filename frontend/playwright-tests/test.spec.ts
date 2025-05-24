import { test, expect } from '@playwright/test';

test.describe('Notes Application Frontend Tests', () => {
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

  test('should create a new note with required fields', async ({ page }) => {
    // Click the create new note button
    await page.getByTestId('add_new_note').click();
    await page.waitForSelector('[data-testid="note-form-overlay"]');

    // Fill in the note form
    await page.getByTestId('text_input_new_note').fill('Test Note');
    await page.getByTestId('author_name_new_note').fill('Test Author');
    await page.getByTestId('author_email_new_note').fill('test@example.com');
    await page.getByTestId('content_new_note').fill('This is a test note content');

    // Save the note
    await page.getByTestId('text_input_save_new_note').click();

    // Wait for the form to close and note to appear
    await page.waitForSelector('[data-testid="note-form-overlay"]', { state: 'hidden' });
    await page.waitForTimeout(1000); // Wait for state update

    // Verify the note was created
    const noteElement = page.getByTestId(/^note-/).first();
    await expect(noteElement).toBeVisible({ timeout: 10000 });
    await expect(noteElement.getByRole('heading', { name: 'Test Note' })).toBeVisible({ timeout: 10000 });
    await expect(noteElement.getByText('By Test Author')).toBeVisible({ timeout: 10000 });
    await expect(noteElement.getByText('This is a test note content')).toBeVisible({ timeout: 10000 });

    // Verify success notification
    await expect(page.getByText('Note created successfully')).toBeVisible({ timeout: 10000 });
  });

  test('should edit an existing note using edit button', async ({ page }) => {
    // Create a note first
    await page.getByTestId('add_new_note').click();
    await page.waitForSelector('[data-testid="note-form-overlay"]');
    await page.getByTestId('text_input_new_note').fill('Note to Edit');
    await page.getByTestId('content_new_note').fill('Original content');
    await page.getByTestId('text_input_save_new_note').click();
    await page.waitForSelector('[data-testid="note-form-overlay"]', { state: 'hidden' });
    await page.waitForTimeout(1000); // Wait for state update

    // Wait for the note to appear and get its ID
    const noteElement = page.getByTestId(/^note-/).first();
    await expect(noteElement).toBeVisible({ timeout: 10000 });
    const noteId = await noteElement.getAttribute('data-testid');
    if (!noteId) throw new Error('Note ID not found');
    const cleanNoteId = noteId.replace('note-', '');

    // Click edit button using data-testid
    await page.getByTestId(`edit-${cleanNoteId}`).click();
    await page.waitForSelector('[data-testid="note-form-overlay"]');

    // Update the note
    await page.getByTestId(`text_input-${cleanNoteId}`).fill('Updated Note');
    await page.getByTestId(`content-${cleanNoteId}`).fill('Updated content');
    await page.getByTestId(`text_input_save-${cleanNoteId}`).click();

    // Wait for the form to close and note to update
    await page.waitForSelector('[data-testid="note-form-overlay"]', { state: 'hidden' });
    await page.waitForTimeout(1000); // Wait for state update

    // Verify the note was updated
    const updatedNote = page.getByTestId(`note-${cleanNoteId}`);
    await expect(updatedNote).toBeVisible({ timeout: 10000 });
    await expect(updatedNote.getByRole('heading', { name: 'Updated Note' })).toBeVisible({ timeout: 10000 });
    await expect(updatedNote.getByText('Updated content')).toBeVisible({ timeout: 10000 });
    await expect(updatedNote.getByText('Note to Edit')).not.toBeVisible({ timeout: 10000 });

    // Verify success notification
    await expect(page.getByText('Note updated successfully')).toBeVisible({ timeout: 10000 });
  });

  test('should delete a note with confirmation dialog', async ({ page }) => {
    // Create a note first
    await page.getByTestId('add_new_note').click();
    await page.waitForSelector('[data-testid="note-form-overlay"]');
    await page.getByTestId('text_input_new_note').fill('Note to Delete');
    await page.getByTestId('content_new_note').fill('This note will be deleted');
    await page.getByTestId('text_input_save_new_note').click();
    await page.waitForSelector('[data-testid="note-form-overlay"]', { state: 'hidden' });
    await page.waitForTimeout(1000); // Wait for state update

    // Wait for the note to appear and get its ID
    const noteElement = page.getByTestId(/^note-/).first();
    await expect(noteElement).toBeVisible({ timeout: 10000 });
    const noteId = await noteElement.getAttribute('data-testid');
    if (!noteId) throw new Error('Note ID not found');
    const cleanNoteId = noteId.replace('note-', '');

    // Click delete button using data-testid
    await page.getByTestId(`delete-${cleanNoteId}`).click();

    // Wait for and confirm deletion in the dialog
    await page.waitForSelector('[data-testid="confirmation-dialog"]');
    await page.getByTestId('confirm-delete').click();

    // Wait for the dialog to close and note to be removed
    await page.waitForSelector('[data-testid="confirmation-dialog"]', { state: 'hidden' });
    await page.waitForTimeout(1000); // Wait for state update

    // Verify the note was deleted
    await expect(page.getByTestId(`note-${cleanNoteId}`)).not.toBeVisible({ timeout: 10000 });

    // Verify success notification
    await expect(page.getByText('Note deleted successfully')).toBeVisible({ timeout: 10000 });
  });

  test('should handle pagination with 4 notes per page', async ({ page }) => {
    // Create multiple notes to test pagination
    for (let i = 0; i < 15; i++) {
      await page.getByTestId('add_new_note').click();
      await page.waitForSelector('[data-testid="note-form-overlay"]');
      await page.getByTestId('text_input_new_note').fill(`Note ${i + 1}`);
      await page.getByTestId('content_new_note').fill(`Content for note ${i + 1}`);
      await page.getByTestId('text_input_save_new_note').click();
      await page.waitForSelector('[data-testid="note-form-overlay"]', { state: 'hidden' });
      await page.waitForTimeout(1000); // Wait for state update
    }

    // Verify pagination controls are visible
    await expect(page.getByTestId('pagination-controls')).toBeVisible({ timeout: 10000 });
    await expect(page.getByTestId('next-page')).toBeVisible({ timeout: 10000 });
    await expect(page.getByTestId('prev-page')).toBeVisible({ timeout: 10000 });

    // Click next page
    await page.getByTestId('next-page').click();
    await page.waitForTimeout(1000); // Wait for page update

    // Verify we're on the second page
    const secondPageNote = page.getByTestId(/^note-/).first();
    await expect(secondPageNote).toBeVisible({ timeout: 10000 });
    await expect(secondPageNote.getByRole('heading', { name: 'Note 5' })).toBeVisible({ timeout: 10000 });
    await expect(page.getByTestId('note-1')).not.toBeVisible({ timeout: 10000 });

    // Click previous page
    await page.getByTestId('prev-page').click();
    await page.waitForTimeout(1000); // Wait for page update

    // Verify we're back on the first page
    const firstPageNote = page.getByTestId(/^note-/).first();
    await expect(firstPageNote).toBeVisible({ timeout: 10000 });
    await expect(firstPageNote.getByRole('heading', { name: 'Note 1' })).toBeVisible({ timeout: 10000 });
    await expect(page.getByTestId('note-5')).not.toBeVisible({ timeout: 10000 });
  });
});
