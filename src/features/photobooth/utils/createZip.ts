type ZipEntry = {
  name: string;
  data: Blob;
};

const crcTable = Uint32Array.from({ length: 256 }, (_, value) => {
  let crc = value;
  for (let bit = 0; bit < 8; bit++) {
    crc = crc & 1 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1;
  }
  return crc >>> 0;
});

function crc32(data: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of data) {
    crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function toArrayBuffer(data: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(data.byteLength);
  copy.set(data);
  return copy.buffer;
}

function createHeader(
  signature: number,
  size: number,
  nameLength: number
): Uint8Array {
  const header = new Uint8Array(size);
  const view = new DataView(header.buffer);

  if (signature === 0x04034b50) {
    view.setUint32(0, signature, true);
    view.setUint16(4, 20, true);
    view.setUint16(6, 0x0800, true);
    view.setUint16(26, nameLength, true);
  } else {
    view.setUint32(0, signature, true);
    view.setUint16(4, 20, true);
    view.setUint16(6, 20, true);
    view.setUint16(8, 0x0800, true);
    view.setUint16(28, nameLength, true);
  }

  return header;
}

export async function createZip(entries: ZipEntry[]): Promise<Blob> {
  const encoder = new TextEncoder();
  const localParts: BlobPart[] = [];
  const centralParts: Uint8Array[] = [];
  let localOffset = 0;
  let centralSize = 0;

  for (const entry of entries) {
    const name = encoder.encode(entry.name);
    const data = new Uint8Array(await entry.data.arrayBuffer());
    const checksum = crc32(data);
    const localHeader = createHeader(0x04034b50, 30, name.length);
    const localView = new DataView(localHeader.buffer);
    localView.setUint32(14, checksum, true);
    localView.setUint32(18, data.length, true);
    localView.setUint32(22, data.length, true);

    localParts.push(
      toArrayBuffer(localHeader),
      toArrayBuffer(name),
      toArrayBuffer(data)
    );

    const centralHeader = createHeader(0x02014b50, 46, name.length);
    const centralView = new DataView(centralHeader.buffer);
    centralView.setUint16(4, 20, true);
    centralView.setUint32(16, checksum, true);
    centralView.setUint32(20, data.length, true);
    centralView.setUint32(24, data.length, true);
    centralView.setUint32(42, localOffset, true);

    centralParts.push(centralHeader, name);
    localOffset += localHeader.length + name.length + data.length;
    centralSize += centralHeader.length + name.length;
  }

  const end = new Uint8Array(22);
  const endView = new DataView(end.buffer);
  endView.setUint32(0, 0x06054b50, true);
  endView.setUint16(8, entries.length, true);
  endView.setUint16(10, entries.length, true);
  endView.setUint32(12, centralSize, true);
  endView.setUint32(16, localOffset, true);

  return new Blob(
    [
      ...localParts,
      ...centralParts.map(toArrayBuffer),
      toArrayBuffer(end),
    ],
    {
    type: "application/zip",
    }
  );
}
