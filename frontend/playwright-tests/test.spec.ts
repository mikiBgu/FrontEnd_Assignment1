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
    // Clear any existing data
    await page.evaluate(() => {
      localStorage.clear();
    });
    
    // Check if we're already logged in by looking for the welcome text
    const isLoggedIn = await page.getByText('Welcome, Test User').isVisible().catch(() => false);
    
    if (!isLoggedIn) {
      try {
        // Click register button
        await page.getByTestId('go_to_create_user_button').click();
        await page.waitForURL('/create-user');
        
        // Fill registration form
        await page.getByTestId('create_user_form_name').fill('Test User');
        await page.getByTestId('create_user_form_email').fill('test@example.com');
        await page.getByTestId('create_user_form_username').fill('testuser');
        await page.getByTestId('create_user_form_password').fill('password123');
        
        // Submit registration
        await page.getByTestId('create_user_form_create_user').click();
        
        // Wait for redirect to home page (not logged in)
        await page.waitForURL('/');
        
        // Wait a bit for any notifications to clear
        await page.waitForTimeout(1000);
        
        // Verify we're not logged in (login/register buttons still visible)
        await expect(page.getByTestId('go_to_login_button')).toBeVisible();
        await expect(page.getByTestId('go_to_create_user_button')).toBeVisible();
      } catch (error) {
        // If registration fails (e.g., user already exists), that's okay
        console.log('Registration failed, user might already exist:', error.message);
        // Make sure we're on the home page
        await page.goto('/');
        await page.waitForSelector('.notes-container');
      }
    }
  });

  test.afterEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('.notes-container');
    
    // Check if user is logged in by looking for welcome text
    const welcomeText = page.getByText('Welcome, Test User');
    if (await welcomeText.isVisible()) {
      // Click on user info to show dropdown first
      await welcomeText.click();
      // Wait for dropdown to appear and click logout
      await page.getByTestId('logout').click();
      // Wait for logout to complete
      await page.waitForTimeout(1000);
    }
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

  // test('should register a new user', async ({ page }) => {

  // });

  test('should login and show correct buttons', async ({ page }) => {
    // Now login
    await page.getByTestId('go_to_login_button').click();
    await page.waitForURL('/login');
    
    // Wait for the login form to be ready
    await page.waitForSelector('[data-testid="login_form"]');
    
    await page.getByTestId('login_form_username').fill('testuser');
    await page.getByTestId('login_form_password').fill('password123');
    await page.getByTestId('login_form_login').click();
    
    // Should redirect to home page and be logged in
    await page.waitForURL('/');
    
    // Wait a bit for the page to fully load
    await page.waitForTimeout(2000);
    
    // Verify login/register buttons are not visible
    await expect(page.getByTestId('go_to_login_button')).not.toBeVisible();
    await expect(page.getByTestId('go_to_create_user_button')).not.toBeVisible();
    
    // Verify user info is displayed (check for the welcome text)
    await expect(page.getByText('Welcome, Test User')).toBeVisible();
    
    // Verify add note button is visible when logged in
    await expect(page.getByTestId('add_new_note')).toBeVisible();
  });

  test('should create, edit, delete a note after login', async ({ page }) => {
    // // First register and login
    // await page.getByTestId('go_to_create_user_button').click();
    // await page.waitForURL('/create-user');
    // await page.getByTestId('create_user_form_name').fill('Test User');
    // await page.getByTestId('create_user_form_email').fill('test@example.com');
    // await page.getByTestId('create_user_form_username').fill('testuser');
    // await page.getByTestId('create_user_form_password').fill('password123');
    // await page.getByTestId('create_user_form_create_user').click();
    // await page.waitForURL('/');
    
    await page.getByTestId('go_to_login_button').click();
    await page.waitForURL('/login');
    await page.getByTestId('login_form_username').fill('testuser');
    await page.getByTestId('login_form_password').fill('password123');
    await page.getByTestId('login_form_login').click();
    await page.waitForURL('/');
    
    // Verify we're logged in
    await expect(page.getByTestId('add_new_note')).toBeVisible();
    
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
    await expect(noteElement.getByText('By Test Author (test@example.com)')).toBeVisible({ timeout: 10000 });
    await expect(noteElement.getByText('This is a test note content')).toBeVisible({ timeout: 10000 });

    // Step 2: Edit the note (should be visible since we're logged in and it's our note)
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
  });

  test('should test pagination with authentication', async ({ page }) => {
    // First register and login
    // await page.getByTestId('go_to_create_user_button').click();
    // await page.waitForURL('/create-user');
    // await page.getByTestId('create_user_form_name').fill('Test User');
    // await page.getByTestId('create_user_form_email').fill('test@example.com');
    // await page.getByTestId('create_user_form_username').fill('testuser');
    // await page.getByTestId('create_user_form_password').fill('password123');
    // await page.getByTestId('create_user_form_create_user').click();
    // await page.waitForURL('/');
    
    await page.getByTestId('go_to_login_button').click();
    await page.waitForURL('/login');
    await page.getByTestId('login_form_username').fill('testuser');
    await page.getByTestId('login_form_password').fill('password123');
    await page.getByTestId('login_form_login').click();
    await page.waitForURL('/');
    
    // Create additional notes if needed to test pagination
    const currentNotesCount = await page.locator('[data-testid^="note-"]').count();
    const notesToCreate = Math.max(0, 5 - currentNotesCount); // Ensure we have at least 5 notes
    
    for (let i = 0; i < notesToCreate; i++) {
      await page.getByTestId('add_new_note').click();
      await page.waitForSelector('[data-testid="note-form-overlay"]');
      await page.getByTestId('text_input_new_note').fill(`Note ${i + 1}`);
      await page.getByTestId('author_name_new_note').fill('Test Author');
      await page.getByTestId('author_email_new_note').fill('test@example.com');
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

  test('should logout and hide CRUD buttons', async ({ page }) => {
    // First register and login
    // await page.getByTestId('go_to_create_user_button').click();
    // await page.waitForURL('/create-user');
    // await page.getByTestId('create_user_form_name').fill('Test User');
    // await page.getByTestId('create_user_form_email').fill('test@example.com');
    // await page.getByTestId('create_user_form_username').fill('testuser');
    // await page.getByTestId('create_user_form_password').fill('password123');
    // await page.getByTestId('create_user_form_create_user').click();
    // await page.waitForURL('/');
    
    await page.getByTestId('go_to_login_button').click();
    await page.waitForURL('/login');
    await page.getByTestId('login_form_username').fill('testuser');
    await page.getByTestId('login_form_password').fill('password123');
    await page.getByTestId('login_form_login').click();
    await page.waitForURL('/');
    
    // Verify we're logged in
    await expect(page.getByTestId('add_new_note')).toBeVisible();
    
    // Click on user info to show dropdown
    await page.getByText('Welcome, Test User').click();
    
    // Click logout
    await page.getByTestId('logout').click();
    
    // Verify we're logged out
    await expect(page.getByTestId('go_to_login_button')).toBeVisible();
    await expect(page.getByTestId('go_to_create_user_button')).toBeVisible();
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

  // Debug test to help identify login issues
  test('debug login process', async ({ page }) => {
    console.log('Starting debug login test...');
    
    // Enable network logging
    page.on('request', request => {
      console.log('Request:', request.method(), request.url());
    });
    
    page.on('response', response => {
      console.log('Response:', response.status(), response.url());
    });
    
    // Navigate to login page
    await page.getByTestId('go_to_login_button').click();
    await page.waitForURL('/login');
    console.log('Navigated to login page');
    
    // Wait for the login form to be ready
    await page.waitForSelector('[data-testid="login_form"]');
    console.log('Login form is ready');
    
    // Fill login form
    await page.getByTestId('login_form_username').fill('testuser');
    await page.getByTestId('login_form_password').fill('password123');
    console.log('Filled login form');
    
    // Submit login
    await page.getByTestId('login_form_login').click();
    console.log('Clicked login button');
    
    // Wait for redirect
    await page.waitForURL('/');
    console.log('Redirected to home page');
    
    // Wait a bit and check the page state
    await page.waitForTimeout(3000);
    
    // Check if we're logged in
    const isLoggedIn = await page.getByText('Welcome, Test User').isVisible();
    console.log('Is logged in:', isLoggedIn);
    
    // Check if login buttons are still visible
    const loginButtonVisible = await page.getByTestId('go_to_login_button').isVisible();
    console.log('Login button still visible:', loginButtonVisible);
    
    // Check if add note button is visible
    const addNoteButtonVisible = await page.getByTestId('add_new_note').isVisible();
    console.log('Add note button visible:', addNoteButtonVisible);
    
    // Take a screenshot for debugging
    await page.screenshot({ path: 'debug-login.png' });
  });
});
