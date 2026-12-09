export type LoginState = { error?: string } | undefined;

type LoginAction = (previousState: LoginState, formData: FormData) => Promise<LoginState>;

export async function submitLoginRequest(
  action: LoginAction,
  previousState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  try {
    return await action(previousState, formData);
  } catch (error) {
    const connectionFailed = error instanceof Error && (
      error.name === 'AbortError' ||
      (error instanceof TypeError && /failed to fetch|fetch failed|networkerror|network request failed|load failed/i.test(error.message))
    );

    if (connectionFailed) {
      return { error: 'Unable to connect. Check your connection and try signing in again.' };
    }

    // Preserve framework redirects and unexpected errors instead of swallowing them.
    throw error;
  }
}
