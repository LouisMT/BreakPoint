/**
 * Saves a finished game to the BreakPoint Google Form.
 *
 * The form is public, so a plain POST to its formResponse endpoint records a
 * response. Google does not send CORS headers, so the request goes out with
 * `no-cors`: the response is opaque and only a network failure can be detected.
 */

const FORM_RESPONSE_URL =
  'https://docs.google.com/forms/d/e/1FAIpQLSfJ8v0wS13uU5jnTLbe337bq-dHmJRlDtfPHNPB8eKYme1kkw/formResponse'

/** The form's question ids, from the form's page source (FB_PUBLIC_LOAD_DATA_). */
const ENTRY = {
  player1Name: 'entry.1940765880',
  player1Score: 'entry.2143664646',
  player2Name: 'entry.141666705',
  player2Score: 'entry.739205028'
}

export interface GameResult {
  names: readonly [string, string]
  scores: readonly [number, number]
}

/** Rejects only when the request could not be sent (e.g. offline). */
export async function submitGameResult ({ names, scores }: GameResult): Promise<void> {
  const body = new URLSearchParams({
    [ENTRY.player1Name]: names[0],
    [ENTRY.player1Score]: String(scores[0]),
    [ENTRY.player2Name]: names[1],
    [ENTRY.player2Score]: String(scores[1])
  })

  await fetch(FORM_RESPONSE_URL, { method: 'POST', mode: 'no-cors', body })
}
