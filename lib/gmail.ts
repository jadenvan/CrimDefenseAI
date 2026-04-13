export async function searchGmailForCase(
  accessToken: string,
  caseNumber: string,
  defendantName: string
) {
  const query = `"${caseNumber}" OR "${defendantName}" has:attachment`;
  const url = `https://gmail.googleapis.com/gmail/v1/users/me/messages?q=${encodeURIComponent(query)}&maxResults=20`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error('Gmail search failed');
  return res.json();
}

export async function getMessageDetails(accessToken: string, messageId: string) {
  const url = `https://gmail.googleapis.com/gmail/v1/users/me/messages/${messageId}?format=full`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error('Failed to fetch message');
  return res.json();
}

export async function getAttachment(accessToken: string, messageId: string, attachmentId: string) {
  const url = `https://gmail.googleapis.com/gmail/v1/users/me/messages/${messageId}/attachments/${attachmentId}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error('Failed to fetch attachment');
  return res.json();
}
