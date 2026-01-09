import { Book } from '../models/book'

export interface MetricsResponse {
  mean_units_sold: number
  cheapest_book: Book | null
  books_written_by_author: Book[]
}

export interface GetMetricsQuery {
  author?: string
}

