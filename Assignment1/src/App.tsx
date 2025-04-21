import React from 'react'
import axios from 'axios'

interface Author {
  name: string
  email: string
}

interface Note {
  id: number
  title: string
  author: Author
  content: string
}

function App() {
  const [notes, setNotes] = React.useState<Note[]>([])
  const [currentPage, setCurrentPage] = React.useState(1)
  const [hasMore, setHasMore] = React.useState(true)
  
  const fetchNotes = (page: number) => {
    axios.get<Note[]>('http://localhost:3001/notes', {
      params: {
        _page: page,
        _limit: 10
      }
    })
    .then(response => {
      setNotes(response.data)
      // If we got fewer than 10 notes, we're probably at the last page
      setHasMore(response.data.length === 10)
    })
    .catch(error => {
      console.error('Error fetching notes:', error)
    })
  }

  React.useEffect(() => {
    fetchNotes(currentPage)
  }, [currentPage])

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1)
    }
  }

  const handleNextPage = () => {
    if (hasMore) {
      setCurrentPage(currentPage + 1)
    }
  }

  return (
    <div>
      <h1>All Notes</h1>
      {
        <>
          {notes.map(note => (
            <div className="note" key={note.id}>
              <h2>{note.title}</h2>
              <small>By {note.author.name}</small><br/>
              <p>{note.content}</p>
            </div>
          ))}
          
          <div className="pagination-controls">
            <button 
              onClick={handlePrevPage} 
              disabled={currentPage === 1}
            >
              Previous Page
            </button>
            <span> Page {currentPage} </span>
            <button 
              onClick={handleNextPage}
              disabled={!hasMore}
            >
              Next Page
            </button>
          </div>
        </>
      }
    </div>
  )
}

export default App