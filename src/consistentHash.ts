import { x64 } from "murmurhash3js"

interface ConsistentHashOptions {
    virtualNodes?: number
}

export default class ConsistentHash {
    // The sorted list of hashed keys
    private readonly sortedKeys: number[] = [];

    //Map hash key -> Physical service node
    private readonly ring: Map< number, string> = new Map();

    // The number of virtual nodes per physical node
    private readonly virtualNodes: number;

    constructor(options : ConsistentHashOptions = {}) {
        this.virtualNodes = options.virtualNodes || 100;
        this.sortedKeys = [];
    }
    //Hash function
    private hashFn(key: string): number {
        const hash: string =  x64.hash128(key);
        const first32Bits: string = hash.slice(0, 8);
        return parseInt(first32Bits, 16)
    }
    //adding node
    public addNode(nodeId: string): void {
        if(this.hasNode(nodeId)) return;

        for(let i: number = 0; i < this.virtualNodes; i++) {
            const virtualNodeKey:number = this.hashFn(`${nodeId}#${i}`);
            this.ring.set(virtualNodeKey, nodeId);
            this.sortedKeys.push(virtualNodeKey);
        }
        // the ring must be sorted for binary search to work
        this.sortedKeys.sort((a, b) => a - b);
        console.log(`[System] Added node ${nodeId} with ${this.virtualNodes} virtual spots.`);
    }

    // Remove a physical server
    public removeNode(nodeId: string ): void {
        for(let i: number = 0; i < this.virtualNodes; i++) {
            const virtualNodeKey:number = this.hashFn(`${nodeId}#${i}`);
            this.ring.delete(virtualNodeKey);

            // Remove from sortedKeys array
            const index: number = this.sortedKeys.indexOf(virtualNodeKey);
            if(index !== -1) this.sortedKeys.splice(index, 1);
        }
        console.log(`[System] Removed node ${nodeId} from the hash ring.`);
    }
    public getNode(dataKey: string): string | null {
        if(this.ring.size === 0) return null;

        const dataKeyHash: number = this.hashFn(dataKey);
        // binary search to find the closest node
        const index: number = this.binarySearch(dataKeyHash);
        // if we reach at the end of the sortedKeys array
        const keyIndex = index === this.sortedKeys.length ? 0 : index;

        const targetHash: number = this.sortedKeys[keyIndex];
        return this.ring.get(targetHash) || null;
    }
    private hasNode(nodeId: string): boolean {
        const checkHash: number = this.hashFn(`${nodeId}#0`);
        return this.ring.has(checkHash);

    }
    // binary search
    private binarySearch(val: number): number {
        let low: number = 0;
        let high: number = this.sortedKeys.length - 1;
        while (low <= high) {
            const mid: number = Math.floor((low + high) / 2);
            if (this.sortedKeys[mid] < val) {
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
        return low;
    }
    public getRingStats(): void {
        console.log(`\n--- Ring Stats ---`);
        console.log(`Total Virtual Nodes: ${this.sortedKeys.length}`);
        console.log(`Physical Nodes Active: ${new Set(this.ring.values()).size}`);
    }
}