import React from 'react'
import axios from 'axios'
import './style.css'

interface Author {
  name: string
  email: string
}

interface Note {
  id: string
  title: string
  author: Author | null
  content: string
}

const limit = 10;
const perPage = 10;


function App() {
  const [notes, setNotes] = React.useState<Note[]>([])
  const [size, setSize] = React.useState(0)
  const [currentPage, setCurrentPage] = React.useState(1)
  const [lastPage, setLastPage] = React.useState(0)
  const [pageNumberButtons, setPageNumberButtons] = React.useState<number[]>([])


  const fetchNotes = (page: number, limit: number, perPage: number) => {
    axios.get<Note[]>('http://localhost:3001/api/notes', {
      params: {
        _page: page,
        _perPage: perPage,
        _limit: limit
      }
    })
      .then(response => {
        setNotes(response.data)
        const totalNotes = parseInt(response.headers['x-total-count'] || '0', 10)
        setSize(totalNotes)
        const totalcountRemainder = totalNotes % limit;
        const pageCount = totalcountRemainder === 0 ? totalNotes / limit : Math.ceil(totalNotes / limit);
        setLastPage(pageCount)
        generatePageNumbers(page, pageCount)
      })
      .catch(error => {
        console.error('Error fetching notes:', error)
      })
  }

  React.useEffect(() => {
    fetchNotes(currentPage, limit, perPage)
  }, [currentPage])


  const getPrevPage = (currentPage: number) =>
    currentPage > 1 ? currentPage - 1 : currentPage;

  const getNextPage = (currentPage: number, lastPage: number) =>
    currentPage < lastPage ? currentPage + 1 : currentPage;

  const getFirstPage = (currentPage: number) =>
    currentPage > 1 ? 1 : currentPage;

  const getLastPage = (currentPage: number, lastPage: number) =>
    currentPage < lastPage ? lastPage : currentPage;

  const handlePrevPage = () => {
    setCurrentPage(getPrevPage(currentPage))
  }

  const handleNextPage = () => {
    setCurrentPage(getNextPage(currentPage, lastPage))
  }

  const handleFirstPage = () => {
    setCurrentPage(getFirstPage(currentPage))
  }
  const handleLastPage = () => {
    setCurrentPage(getLastPage(currentPage, lastPage))
  }

  const generatePageNumbers = (currentPage: number, totalPages: number) => {
    totalPages <= 5 ? setPageNumberButtons(Array.from({ length: totalPages }, (_, i) => i + 1)) :
      currentPage < 4 ? setPageNumberButtons([1, 2, 3, 4, 5]) :
        currentPage > totalPages - 3 ? setPageNumberButtons([
          totalPages - 4,
          totalPages - 3,
          totalPages - 2,
          totalPages - 1,
          totalPages
        ]) :
          setPageNumberButtons([
            currentPage - 2,
            currentPage - 1,
            currentPage,
            currentPage + 1,
            currentPage + 2
          ]);
  }

  const handleClickPage = (toPage: number) => {
    setCurrentPage(toPage)
  }

  return (
    <div>
      <h2>All Notes</h2>
      {
        <>
          {notes.map(note => (
            <div className="note" key={note.id}>
              <h3>{note.title}</h3>
              {note.author && <small>By {note.author.name}</small>}<br />
              <p>{note.content}</p>
            </div>
          ))}

          <div>
            <span> Total notes: {size}</span>
          </div>

          <div className="pagination-controls">
            <button name="first"
              onClick={handleFirstPage}
              disabled={currentPage === 1}
            >
              First Page
            </button>
            <button name="previous"
              onClick={handlePrevPage}
              disabled={currentPage === 1}
            >
              Previous Page
            </button>
            {pageNumberButtons.map(pageNum => (
              <button name={"page-" + pageNum}
                key={pageNum}
                onClick={() => handleClickPage(pageNum)}
                style={{
                  fontWeight: pageNum === currentPage ? "bold" : "normal",
                  backgroundColor: pageNum === currentPage ? "#ddd" : "",
                  color: pageNum === currentPage ? "black" : "white"
                }}
                disabled={pageNum === currentPage}
              >
                {pageNum}
              </button>
            ))}
            <button name="next"
              onClick={handleNextPage}
              disabled={currentPage === lastPage}
            >
              Next Page
            </button>
            <button name="last"
              onClick={handleLastPage}
              disabled={currentPage === lastPage}
            >
              Last Page
            </button>
          </div>
        </>
      }
    </div>
  )
}

export default App