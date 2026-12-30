import { Anuphan, Darker_Grotesque } from "next/font/google";

export const darker = Darker_Grotesque({ variable: "--font-darker", subsets: ["latin"] });
/** Course texts are in Thai, which Darker Grotesque has no letters for. */
export const thai = Anuphan({ variable: "--font-thai", subsets: ["thai", "latin"] });
