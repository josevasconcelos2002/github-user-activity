import os from 'os';



function main() {
    const args = process.argv.splice(2);

    if (args.length != 1) {
        console.log("Usage:  node app.js <username>");
    } else {
        const username = args[0];
        fetchUserActivity(username);
    }
}

async function fetchUserActivity(username) {
    const url = "https://api.github.com/users/" + username + "/events";

    try {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`Response status: ${response.status}`);
        } else {
            const userActivity = await response.json();
            const formatted = userActivity.map(formatEvent);
            console.log(formatted.join(os.EOL));
        }
    }
    catch (error) {
        console.log(error);
    }
}

function formatEvent(event) {
    const { type, actor, repo, payload } = event;

    switch (type) {
        case "PushEvent": {
            const branch = payload.ref?.replace("refs/heads/", "") || "unknown branch";
            const commitCount = payload.commits ? payload.commits.length : 0;
            return `${actor.login} pushed ${commitCount} commit${commitCount !== 1 ? "s" : ""} to ${repo.name} (${branch})`;
        }

        case "PullRequestEvent": {
            const { action, number } = payload;
            return `${actor.login} ${action} pull request #${number} on ${repo.name}`;
        }

        case "CreateEvent": {
            return `${actor.login} created ${payload.ref_type} ${payload.ref} on ${repo.name}`;
        }

        case "IssuesEvent": {
            return `${actor.login} ${payload.action} issue #${payload.issue.number} on ${repo.name}`;
        }

        default:
            return `${actor.login} did ${type} on ${repo.name}`;
    }
}


main();