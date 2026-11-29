// import * as fs from "node:fs/promises";
// import readline from "node:readline";

// const rl = readline.createInterface({
//     input: process.stdin,
//     output: process.stdout,
// });

// const createFolder = () => {
//     console.log("Welcome to my AI Agent!");

//     rl.question("Enter your folder name: ", async (folderName) => {
//         try {
//             await fs.mkdir(folderName, { recursive: true });

//             console.log(`Folder "${folderName}" created successfully!`);

//         } catch (error) {
//             console.error(`Error creating folder: ${error.message}`);
//         } finally {
//             rl.close();
//         }
//     });
// };

// createFolder();