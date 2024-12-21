export class SearchRegexService {
  //!--> escape special characters..........................................|
  async searchEscapeRegex(string: String) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
}
