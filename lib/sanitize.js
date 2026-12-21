import sanitizeHtml from 'sanitize-html';

export function cleanHtml(dirty) {
  return sanitizeHtml(dirty, {
    allowedTags: ['h1','h2','h3','p','br','strong','em','u','s','ul','ol','li','blockquote','a','hr','code','pre'],
    allowedAttributes: { a: ['href', 'target', 'rel'], '*': ['style'] },
    allowedStyles: { '*': { 'text-align': [/^(left|right|center|justify)$/] } },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    transformTags: {
      a: sanitizeHtml.simpleTransform('a', { target: '_blank', rel: 'noopener noreferrer nofollow' }),
    },
  });
}
