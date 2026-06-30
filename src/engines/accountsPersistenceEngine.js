/**
 * =============================================================================
 * accountsPersistenceEngine.js
 * =============================================================================
 * Mock PersistenceEngine for handling auto-save functionality.
 * In a production app, this would connect to a real backend API.
 *
 * यह PersistenceEngine auto-save functionality को संभालने के लिए एक मॉक है।
 * एक production ऐप में, यह एक real backend API से connect करेगा।
 * =============================================================================
 */

/**
 * PersistenceEngine - Handles debounced and immediate saves
 * डिबाउंस्ड और तत्काल सेव को संभालता है
 */
export class PersistenceEngine {
  constructor(saveHandler, options = {}) {
    this.saveHandler = saveHandler;
    this.debounceMs = options.debounceMs ?? 500;
    this.maxQueueSize = options.maxQueueSize ?? 10;
    this.debug = options.debug ?? false;

    this.queue = [];
    this.debounceTimer = null;
    this.isSaving = false;
    this.hasPendingChanges = false;
    this.lastError = null;
  }

  /**
   * Trigger a debounced save
   * डिबाउंस्ड सेव को ट्रिगर करें
   */
  triggerSave(data) {
    this.hasPendingChanges = true;
    this.queue.push(data);

    if (this.queue.length > this.maxQueueSize) {
      this.queue.shift();
    }

    // Clear existing debounce timer
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
    }

    // Set new debounce timer
    this.debounceTimer = setTimeout(() => {
      this._executeSave();
    }, this.debounceMs);
  }

  /**
   * Immediate save without debounce
   * बिना debounce के तत्काल सेव
   */
  async saveNow(data) {
    try {
      this.isSaving = true;
      this.lastError = null;

      // Call the save handler
      if (typeof this.saveHandler === 'function') {
        await this.saveHandler(data);
      }

      this.isSaving = false;
      this.hasPendingChanges = false;
      this.queue = [];

      if (this.debug) {
        console.log('[PersistenceEngine] Save successful:', data);
      }
    } catch (error) {
      this.lastError = error;
      this.isSaving = false;

      if (this.debug) {
        console.error('[PersistenceEngine] Save failed:', error);
      }

      throw error;
    }
  }

  /**
   * Execute the actual save operation
   * वास्तविक सेव ऑपरेशन को execute करें
   */
  async _executeSave() {
    try {
      this.isSaving = true;
      this.lastError = null;

      // Get the latest data from queue
      const dataToSave = this.queue[this.queue.length - 1];

      if (typeof this.saveHandler === 'function') {
        await this.saveHandler(dataToSave);
      }

      this.isSaving = false;
      this.hasPendingChanges = false;
      this.queue = [];

      if (this.debug) {
        console.log('[PersistenceEngine] Debounced save successful:', dataToSave);
      }
    } catch (error) {
      this.lastError = error;
      this.isSaving = false;

      if (this.debug) {
        console.error('[PersistenceEngine] Debounced save failed:', error);
      }
    }
  }

  /**
   * Get current engine status
   * वर्तमान engine status प्राप्त करें
   */
  getStatus() {
    return {
      isSaving: this.isSaving,
      hasPendingChanges: this.hasPendingChanges,
      queueSize: this.queue.length,
      lastError: this.lastError,
    };
  }

  /**
   * Cleanup resources
   * resources को साफ करें
   */
  destroy() {
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
    }
    this.queue = [];
    this.isSaving = false;
    this.hasPendingChanges = false;
  }
}

export default PersistenceEngine;
