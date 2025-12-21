export class NFCService {
  static isSupported() {
    return 'NDEFReader' in window
  }

  static async write(message: string, recordType: 'text' | 'url' | 'json' = 'text') {
    if (!this.isSupported()) {
      throw new Error('Web NFC is not supported in this browser.')
    }

    const ndef = new (window as any).NDEFReader()

    let records: any[] = []
    if (recordType === 'url') {
      records = [{ recordType: 'url', data: message }]
    } else if (recordType === 'json') {
      const encoder = new TextEncoder()
      records = [
        { recordType: 'mime', mediaType: 'application/json', data: encoder.encode(message) }
      ]
    } else {
      records = [{ recordType: 'text', data: message }]
    }

    await ndef.write({ records })
  }

  static async read() {
    if (!this.isSupported()) {
      throw new Error('Web NFC is not supported in this browser.')
    }

    const ndef = new (window as any).NDEFReader()
    await ndef.scan()

    return new Promise((resolve, reject) => {
      ndef.onreading = (event: any) => {
        const decoder = new TextDecoder()
        const records: any[] = []
        for (const record of event.message.records) {
          if (record.recordType === 'text') {
            records.push({ type: 'text', data: decoder.decode(record.data) })
          } else if (record.recordType === 'url') {
            records.push({ type: 'url', data: decoder.decode(record.data) })
          } else if (record.mediaType === 'application/json') {
            records.push({ type: 'json', data: JSON.parse(decoder.decode(record.data)) })
          } else {
            records.push({ type: record.recordType, data: 'Unknown data' })
          }
        }
        resolve({ serialNumber: event.serialNumber, records })
      }

      ndef.onreadingerror = () => {
        reject(new Error('Cannot read data from the NFC tag. Try another one?'))
      }
    })
  }
}

