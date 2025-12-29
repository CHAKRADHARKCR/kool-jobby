import {Component} from 'react'
import {Link} from 'react-router-dom'
import Cookies from 'js-cookie'
import Loader from 'react-loader-spinner'
import './index.css'
import Header from '../Header'

const apiStatusConstants = {
  success: 'SUCCESS',
  failure: 'FAILURE',
  inProgress: 'IN_PROGRESS',
}

class Jobs extends Component {
  state = {
    jobsList: [],
    searchInput: '',
    selectedEmploymentTypes: [],
    selectedSalaryRange: '',
    apiStatus: apiStatusConstants.inProgress,
  }

  componentDidMount() {
    this.getJobs()
  }

  getJobs = async () => {
    this.setState({apiStatus: apiStatusConstants.inProgress})
    const {
      searchInput,
      selectedEmploymentTypes,
      selectedSalaryRange,
    } = this.state
    const employmentType = selectedEmploymentTypes.join(',')
    const apiUrl = `https://apis.ccbp.in/jobs?employment_type=${employmentType}&minimum_package=${selectedSalaryRange}&search=${searchInput}`
    const jwtToken = Cookies.get('jwt_token')
    const options = {
      method: 'GET',
      headers: {Authorization: `Bearer ${jwtToken}`},
    }
    const response = await fetch(apiUrl, options)
    const data = await response.json()

    if (response.ok) {
      this.setState({
        jobsList: data.jobs,
        apiStatus: apiStatusConstants.success,
      })
    } else {
      this.setState({apiStatus: apiStatusConstants.failure})
    }
  }

  onChangeSearchInput = event =>
    this.setState({searchInput: event.target.value})

  onClickSearch = () => this.getJobs()

  onChangeEmploymentType = event => {
    const {value, checked} = event.target
    this.setState(prevState => {
      const updatedTypes = checked
        ? [...prevState.selectedEmploymentTypes, value]
        : prevState.selectedEmploymentTypes.filter(type => type !== value)
      return {selectedEmploymentTypes: updatedTypes}
    }, this.getJobs)
  }

  onChangeSalaryRange = event => {
    this.setState({selectedSalaryRange: event.target.value}, this.getJobs)
  }

  renderJobsList = () => {
    const {jobsList} = this.state
    if (jobsList.length === 0) {
      return (
        <div className="no-jobs-view">
          <img
            src="https://assets.ccbp.in/frontend/react-js/no-jobs-img.png"
            alt="no jobs"
          />
          <h1>No Jobs Found</h1>
          <p>We could not find any jobs. Try other filters.</p>
        </div>
      )
    }

    return (
      <ul className="jobs-list">
        {jobsList.map(job => (
          <Link to={`/jobs/${job.id}`} className="job-link" key={job.id}>
            <li className="job-card">
              <img
                src={job.company_logo_url}
                alt="company logo"
                className="company-logo"
              />
              <div className="job-info">
                <h1 className="job-title">{job.title}</h1>
                <p>{job.rating}</p>
                <p>{job.employment_type}</p>
                <p className="job-location">{job.location}</p>
                <p className="job-package">{job.package_per_annum}</p>
                <h1>Description</h1>
                <p className="job-description">{job.job_description}</p>
              </div>
            </li>
          </Link>
        ))}
      </ul>
    )
  }

  renderLoader = () => (
    <div data-testid="loader" className="loader-container">
      <Loader type="ThreeDots" color="#4f46e5" height={50} width={50} />
    </div>
  )

  renderFailureView = () => (
    <div className="failure-view">
      <img
        src="https://assets.ccbp.in/frontend/react-js/failure-img.png"
        alt="failure view"
      />
      <h1>Oops! Something Went Wrong</h1>
      <p>We cannot seem to find the page you are looking for</p>
      <button type="button" onClick={this.getJobs}>
        Retry
      </button>
    </div>
  )

  renderSwitch = () => {
    const {apiStatus} = this.state
    switch (apiStatus) {
      case apiStatusConstants.inProgress:
        return this.renderLoader()
      case apiStatusConstants.success:
        return this.renderJobsList()
      case apiStatusConstants.failure:
        return this.renderFailureView()
      default:
        return null
    }
  }

  render() {
    const {employmentTypesList, salaryRangesList} = this.props
    const {
      searchInput,
      selectedEmploymentTypes,
      selectedSalaryRange,
    } = this.state

    return (
      <div className="jobs-container">
        <div className="filters-section">
          <input
            type="search"
            value={searchInput}
            onChange={this.onChangeSearchInput}
            placeholder="Search jobs"
          />
          <button
            type="button"
            data-testid="searchButton"
            onClick={this.onClickSearch}
          >
            Search
          </button>
          <h3>Type of Employement</h3>
          <ul>
            {employmentTypesList.map(type => (
              <li>
                <label key={type.employmentTypeId} className="checkbox-label">
                  <input
                    type="checkbox"
                    value={type.employmentTypeId}
                    checked={selectedEmploymentTypes.includes(
                      type.employmentTypeId,
                    )}
                    onChange={this.onChangeEmploymentType}
                  />
                  {type.label}
                </label>
              </li>
            ))}
          </ul>

          <h3>Salary Range</h3>
          {salaryRangesList.map(range => (
            <label key={range.salaryRangeId}>
              <input
                type="radio"
                name="salaryRange"
                value={range.salaryRangeId}
                checked={selectedSalaryRange === range.salaryRangeId}
                onChange={this.onChangeSalaryRange}
              />
              {range.label}
            </label>
          ))}
        </div>

        {this.renderSwitch()}
      </div>
    )
  }
}

export default Jobs
