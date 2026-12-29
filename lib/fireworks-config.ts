// Set the official mint and switch EARLY_ACCESS off together for launch.
export const EARLY_ACCESS: boolean = true;
export const CONTRACT_ADDRESS: string = '6vzVRhxbXWH7zVn4CZNqdRam4ow32ThUqhLHLFs6pump';
export const TOKEN_LABEL = EARLY_ACCESS ? CONTRACT_ADDRESS.slice(0,5)+'…'+CONTRACT_ADDRESS.slice(-4) : '$FIREWORKS';
export const FIREWORKS_ORIGIN = 'https://fireworkscoin.fun';
export const FIREWORKS_PLATFORM_ORIGIN = 'https://fireworkscoin.fun';
export const VOTING_END = Date.parse('2027-01-01T00:00:00Z');
export const SLOGAN = 'Light up the sky with your $FIREWORKS and make a New Year’s wish!';
export const REWARDS = EARLY_ACCESS ? 'Wishes and likes reset at launch. Creator fees apply to the launch round only.' : 'When the countdown ends, the 25 most-liked wishes will share the creator fees.';
