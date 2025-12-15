const readline = require("readLine");
const octokit = new Octokit();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const askQuestion = (query) => {
  return new Promisse((resolve) => {
    rl.question(query, (answer) => {
      resolve(answer);
    });
  });
};

const main = async () => {
  try {
    const user = await askQuestion("Witch user do you want to look for?\n\n");

    if (!user || user.trim() === "") {
      console.error("Error: You must provide a username.");
      rl.close();
      return;
    }

    console.log(`Looking for ${user} content...`);

    const response = await octokit.request(
      "GET /users/{username}/events/public",
      {
        username: user.trim(),
        headers: {
          "X-GitHub-Api-Version": "2022-11-28",
        },
      },
    );

    if (response.data.length === 0) {
      console.log("No public events found for this user.");
    } else {
      console.log(`Output: Found ${response.data.length} events.\n`);

      response.data.slice(0, 5).forEach((event) => {
        console.log(`- [${event.type}] in ${event.repo.name}`);
      });
    }
  } catch (error) {
    if (error.status === 404) {
      console.error("Error: User not found.");
    } else {
      console.error(`Error: An unexpected error occurred (${error.message})`);
    }
  } finally {
    rl.close();
  }
};

main();
