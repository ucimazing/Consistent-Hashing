import  consistentHash  from './consistentHash';

const ch = new consistentHash({ virtualNodes: 50 });
ch.addNode("Server1");
ch.addNode("Server2");
ch.addNode("Server3");

const users = ["User1", "User2", "User3", "User4", "User5", "User6", "User7", "User8", "User9", "User10"];

console.log("initial distribution");

users.forEach(user => {
    console.log(`${user} maps to ${ch.getNode(user)}`);
});

console.log("adding a server");
ch.addNode("Server4");

console.log("checking redistribution");
users.forEach(user => {
    const server = ch.getNode(user);
    const moved = server === "Server4" ? "moved" : "not moved";
    console.log(`${user} maps to ${server} (${moved})`);
});
// Simulate removing a server
console.log("removing a server");
ch.removeNode("Server2");
console.log("Check failover (Keys should move to neighbourous servers):");
users.forEach(user => {
    console.log(`${user} maps to ${ch.getNode(user)}`);
})

