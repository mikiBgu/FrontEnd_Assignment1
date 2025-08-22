/**
 * Sanitizes HTML content by removing dangerous tags and attributes
 * while preserving safe formatting tags.
 */
export function sanitizeHtml(html: string): string {
  // Remove script tags and their content
  let sanitized = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  
  // Remove dangerous tags
  const dangerousTags = [
    'script', 'iframe', 'object', 'embed', 'form', 'input', 'textarea', 
    'select', 'button', 'link', 'meta', 'style', 'base', 'title'
  ];
  
  dangerousTags.forEach(tag => {
    const regex = new RegExp(`<\\/?${tag}\\b[^>]*>`, 'gi');
    sanitized = sanitized.replace(regex, '');
  });
  
  // Remove dangerous attributes
  const dangerousAttributes = [
    'onclick', 'onload', 'onerror', 'onmouseover', 'onmouseout', 'onfocus', 
    'onblur', 'onchange', 'onsubmit', 'onkeydown', 'onkeyup', 'onkeypress',
    'onmousedown', 'onmouseup', 'onmousemove', 'oncontextmenu', 'onabort',
    'onbeforeunload', 'onerror', 'onhashchange', 'onmessage', 'onoffline',
    'ononline', 'onpagehide', 'onpageshow', 'onpopstate', 'onresize',
    'onstorage', 'onunload', 'javascript:', 'vbscript:', 'data:'
  ];
  
  dangerousAttributes.forEach(attr => {
    const regex = new RegExp(`\\s+${attr}\\s*=\\s*["'][^"']*["']`, 'gi');
    sanitized = sanitized.replace(regex, '');
    
    // Also remove attribute without quotes
    const regex2 = new RegExp(`\\s+${attr}\\s*=\\s*[^\\s>]+`, 'gi');
    sanitized = sanitized.replace(regex2, '');
  });
  
  // Remove any remaining javascript: or vbscript: protocols
  sanitized = sanitized.replace(/javascript:/gi, '');
  sanitized = sanitized.replace(/vbscript:/gi, '');
  sanitized = sanitized.replace(/data:/gi, '');
  
  return sanitized;
}

/**
 * Checks if HTML content contains potentially dangerous content
 */
export function hasDangerousContent(html: string): boolean {
  const dangerousPatterns = [
    /<script\b/i,
    /javascript:/i,
    /vbscript:/i,
    /on\w+\s*=/i,
    /<iframe\b/i,
    /<object\b/i,
    /<embed\b/i
  ];
  
  return dangerousPatterns.some(pattern => pattern.test(html));
} 