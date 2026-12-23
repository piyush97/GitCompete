export const HOME_PLAYER = "piyush97";

// `vs` is shorthand for `rival`; a bare `?vs` means the site owner. The challenger is
// never guessed, so a `?vs=` link waits for the visitor to enter a username.
export function playersFromSearch(search) {
  const params = new URLSearchParams(search);
  const vs = params.has("vs") ? params.get("vs").trim() || HOME_PLAYER : "";
  return {
    challenger: params.get("challenger")?.trim() || "",
    rival: params.get("rival")?.trim() || vs,
  };
}
