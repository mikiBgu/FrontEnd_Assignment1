

import { test, expect, request } from '@playwright/test';

test.describe.serial('Notes Frontend Tests', () => {

  const time = Date.now();
  const baseUrl = 'http://localhost:3000';
  

  const user = {
    name: 'Test User',
    email: `user_${time}@email.com`,
    username: `testuser_${time}`,
    password: 'testpassword'
  }

  const loginUser = async (page) => {
    await page.getByTestId('go_to_login_button').click();
    await page.getByTestId('login_form_username').fill(user.username);
    await page.getByTestId('login_form_password').fill(user.password);
    await page.getByTestId('login_form_login').click();
    const notification = page.locator('.notification');
    await expect(notification).toHaveText('Logged in successfully!'); // Ensure login was successful
    //await notification.click();
    await expect(page.getByTestId('logout')).toBeVisible(); // Ensure logout button is visible
  }

  const ensureLogin = async (page) => {
    if (await page.getByTestId('go_to_login_button').isVisible()) { // Check if user is logged out
      await loginUser(page);
    }
  }

  const createNote = async (page, actionType) => {
    const testContent = `Test Note Content ${actionType} ${time}`;
    
    await page.getByTestId('add_new_note').click();
    await page.getByTestId('text_input_new_note').fill(testContent);
    await page.getByTestId('content_new_note').fill(testContent);
    await page.getByTestId('text_input_save_new_note').click();

    // Wait for the notification to change to the expected text
    const notification = page.locator('.notification');
    await expect(notification).toHaveText('Note created successfully'); // Ensure note creation was successful

    // Ensure first note has test content
    await expect(page.locator('.note').filter({ hasText: testContent }).first()).toBeVisible();

    const firstNote = page.locator('.note').first();
    const noteTestId = await firstNote.getAttribute('data-testid');
    // Extract just the ID part from "note-{id}"
    const noteId = noteTestId?.replace('note-', '') || '';
    return { noteId, firstNote };
  }

  test.beforeEach(async ({ page }) => {
    await page.goto(baseUrl);
  });

  test.afterAll(async () => {
    const context = await request.newContext();
    await context.delete(`/test/notes/user/${user.username}`); // Clean up user notes after all tests
    await context.delete(`/test/user/:${user.username}`) // Clean up user after all tests
    await context.dispose();
  });

  test('should create a new user', async ({ page }) => {
    await page.getByTestId('go_to_create_user_button').click();
    await page.getByTestId('create_user_form_name').fill(user.name);
    await page.getByTestId('create_user_form_email').fill(user.email);
    await page.getByTestId('create_user_form_username').fill(user.username);
    await page.getByTestId('create_user_form_password').fill(user.password);
    await page.getByTestId('create_user_form_create_user').click();
    const notification = page.locator('.notification');
    await expect(notification).toHaveText('User created successfully!'); // Ensure user creation was successful
    await expect(page.getByTestId('go_to_login_button')).toBeVisible(); // Ensure routed back to homepage
  });

  test('should login with created user', async ({ page }) => {
    await loginUser(page);
  });

  test('should create a new note', async ({ page }) => {
    await ensureLogin(page); 
    await createNote(page, "create");
  });

  test('should display notes with correct test IDs', async ({ page }) => {
    await ensureLogin(page); 
    const {noteId} = await createNote(page, "read");
    
    // Verify correct test IDs for all interactive elements
    await expect(page.getByTestId(`edit-${noteId}`)).toBeVisible();
    await expect(page.getByTestId(`delete-${noteId}`)).toBeVisible();
  });

  // Update test
  test('should update a note', async ({ page }) => {

    await ensureLogin(page);
    const { noteId, firstNote } = await createNote(page, "update");
    const updatedContent = 'Updated Note Content';
    
    // Enter edit mode
    await page.getByTestId(`edit-${noteId}`).click();
    
    // Update content
    await page.getByTestId(`text_input-${noteId}`).fill(updatedContent);
    await page.getByTestId(`text_input_save-${noteId}`).click();
    
    // Verify update was successful
    //const notification = page.locator('.notification');
    //await expect(notification).toHaveText('Note updated');
    await expect(firstNote).toContainText(updatedContent);
  });

  // Delete test
  test('should delete a note', async ({ page }) => {
    await ensureLogin(page);
    const { noteId, firstNote } = await createNote(page, "delete");
    
    // Delete the note
    await page.getByTestId(`delete-${noteId}`).click();
    
    // Verify deletion was successful
    //const notification = page.locator('.notification');
    //await expect(notification).toHaveText('Note deleted');
    // check the note is no longer visible
    await expect(page.locator(`.note[data-testid="${noteId}"]`)).toHaveCount(0);
  });

  test('should correctly render rich HTML tags', async ({ page }) => {
    await ensureLogin(page);
    
    // Create a note with rich HTML content
    await page.getByTestId('add_new_note').click();
    await page.getByTestId('text_input_new_note').fill('HTML Test Note');
    await page.getByTestId('content_new_note').fill('<b>Bold text</b> and <i>italic text</i>');
    await page.getByTestId('text_input_save_new_note').click();
    
    // Wait for creation notification
    const notification = page.locator('.notification');
    await expect(notification).toHaveText('Note created successfully');
    
    // Verify HTML is rendered correctly
    const noteElement = page.locator('.note').first();
    await expect(noteElement.locator('b')).toContainText('Bold text');
    await expect(noteElement.locator('i')).toContainText('italic text');

  });

  test('should block XSS when sanitizer is on', async ({ page }) => {
    await ensureLogin(page);
    
    // Create note with XSS payload while sanitizer is ON
    await page.getByTestId('add_new_note').click();
    const xssPayload = '<img src="x" onerror="alert(\'XSS\')" />';
    await page.getByTestId('text_input_new_note').fill('XSS Block Test Note');
    await page.getByTestId('content_new_note').fill(xssPayload);
    await page.getByTestId('text_input_save_new_note').click();
    
    // Wait for creation notification
    const notification = page.locator('.notification');
    await expect(notification).toHaveText('Note created successfully');
    
    // Verify dangerous attributes are removed
    const noteElement = page.locator('.note').first();
    await expect(noteElement.locator('img[onerror]')).toHaveCount(0); // onerror attribute should be removed

  });

  test('should allow XSS when sanitizer is off', async ({ page }) => {
    await ensureLogin(page);
 
    await page.getByTestId('disable_sanitizer').click();

    // Handle the alert that will appear - set this up BEFORE creating the note
    // page.on('dialog', async dialog => {
    //   expect(dialog.message()).toBe('XSS');
    //   await dialog.dismiss();
    // });

    // Create note with XSS payload while sanitizer is OFF
    await page.getByTestId('add_new_note').click();
    
    // Turn off sanitizer in the note form
    await page.getByTestId('sanitizer-toggle').click();
    
    const xssPayload = '<img src="x" onerror="alert(\'XSS\')" />';
    await page.getByTestId('text_input_new_note').fill('XSS Test Note');
    await page.getByTestId('content_new_note').fill(xssPayload);
    await page.getByTestId('text_input_save_new_note').click();
    
    // Wait for creation notification
    const notification = page.locator('.notification');
    await expect(notification).toHaveText('Note created successfully');
    
    // Verify dangerous attributes are preserved
    const noteElement = page.locator('.note').first();
    await expect(noteElement.locator('img[onerror]')).toHaveCount(1); // onerror attribute should exist

 
  });

  test('should logout user', async ({ page }) => {
    await ensureLogin(page); // Ensure user is logged in before logout
    await page.getByTestId('logout').click();
    //const notification = page.locator('.notification');
    //await expect(notification).toHaveText('Logged out successfully!'); // Ensure logout was successful
    await expect(page.getByTestId('go_to_login_button')).toBeVisible(); // Ensure routed back to homepage
  });
});
