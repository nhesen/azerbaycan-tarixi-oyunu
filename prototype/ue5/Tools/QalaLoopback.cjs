'use strict';
// Only used by the explicitly selected local UE 5.8 signalling server process.
// Wilbur exposes --streamer_host and --sfu_host but no equivalent for the web port.
const { Server } = require('node:net');
const listen = Server.prototype.listen;
const local = '127.0.0.1';
Server.prototype.listen = function (first, ...rest) {
    const options = first && typeof first === 'object' ? { ...first } : { port: first };
    if (options.path || options.fd != null || options.handle ||
        !['8080', '8888', '8889'].includes(String(options.port))) {
        throw new Error('Qala: unexpected listener refused');
    }
    if (typeof first !== 'object' && typeof rest[0] === 'string') rest.shift();
    if (typeof rest[0] === 'number') options.backlog = rest.shift();
    const tail = rest.filter(v => v != null);
    if (tail.length > 1 || (tail.length && typeof tail[0] !== 'function')) {
        throw new Error('Qala: unknown listen signature');
    }
    options.port = Number(options.port);
    options.host = local;
    return listen.call(this, options, ...tail);
};
